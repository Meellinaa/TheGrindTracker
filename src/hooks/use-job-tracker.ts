import { useEffect, useState, useCallback } from "react";
import { safeStatus, type AppStatus, type Job } from "@/data/jobs";
import { saveResumeData, loadResumeData, deleteResumeData } from "@/lib/resume-store";

/** Strip big base64 payloads before writing to localStorage (files live in IndexedDB). */
const stripForStorage = (s: JobState): JobState => {
  const out: JobState = { ...s };
  if (out.resumeFile) out.resumeFile = { ...out.resumeFile, dataUrl: "" };
  if (out.coverLetter) out.coverLetter = { ...out.coverLetter, dataUrl: "" };
  return out;
};

/** IndexedDB key for a cover letter (kept separate from the resume file). */
export const coverLetterKey = (id: string) => `${id}::cover-letter`;

export type ResumeFile = { name: string; dataUrl: string; size: number };
export type TimelineEvent = { date: string; status: AppStatus; note?: string };

export type JobState = {
  status: AppStatus;
  resumeReady: boolean;
  opensOn?: string;
  closesOn?: string;
  appliedOn?: string;
  notes?: string;
  resumeFile?: ResumeFile;
  coverLetter?: ResumeFile;
  timeline?: TimelineEvent[];
};

export type Role = {
  id: string;
  title: string;
  link?: string;
  location?: string;
};

const KEY = "job-tracker-v1";
const CUSTOM_KEY = "job-tracker-custom-v1";
const ROLES_KEY = "job-tracker-roles-v1";
const V2_APPLICATIONS_KEY = "job-tracker-applications-v2";
const V2_RESTORED_KEY = "job-tracker-v2-restored-v1";

/** Map the short-lived v2 statuses back onto the classic statuses. */
const v2StatusToV1: Record<string, AppStatus> = {
  applied: "applied",
  screen: "applied",
  interviewing: "interview",
  interviewed: "interviewed",
  "final-round": "interview",
  offer: "offer",
  rejected: "rejected",
};

type V2Application = {
  sourceKey?: string;
  role?: string;
  dateApplied?: string;
  deadline?: string;
  status?: string;
  resumeFileName?: string;
  notes?: string;
};

/** Storage key for a role's own tracking state (reuses the same JobState shape). */
export const roleKey = (jobId: string, roleId: string) => `${jobId}::${roleId}`;

const defaultState: JobState = {
  status: "not-started",
  resumeReady: false,
};

export function useJobTracker() {
  const [map, setMap] = useState<Record<string, JobState>>({});
  const [customJobs, setCustomJobs] = useState<Job[]>([]);
  const [rolesByJob, setRolesByJob] = useState<Record<string, Role[]>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const stored: Record<string, JobState> = JSON.parse(raw);
        setMap(stored);
        // Re-attach resume + cover letter payloads from IndexedDB; migrate any still inline.
        for (const [id, st] of Object.entries(stored)) {
          const attach = (slot: "resumeFile" | "coverLetter", key: string) => {
            const file = st[slot];
            if (!file) return;
            if (file.dataUrl) {
              saveResumeData(key, file.dataUrl).catch(() => {});
            } else {
              loadResumeData(key)
                .then((dataUrl) => {
                  if (!dataUrl) return;
                  setMap((prev) => {
                    const current = prev[id];
                    if (!current?.[slot]) return prev;
                    return { ...prev, [id]: { ...current, [slot]: { ...current[slot]!, dataUrl } } };
                  });
                })
                .catch(() => {});
            }
          };
          attach("resumeFile", id);
          attach("coverLetter", coverLetterKey(id));
        }
      }
      const rawC = localStorage.getItem(CUSTOM_KEY);
      if (rawC) setCustomJobs(JSON.parse(rawC));
      const rawR = localStorage.getItem(ROLES_KEY);
      if (rawR) setRolesByJob(JSON.parse(rawR));
      // One-time recovery: pull anything saved during the v2 split-view period
      // back into the classic map, without overwriting existing entries.
      if (localStorage.getItem(V2_RESTORED_KEY) !== "true") {
        const rawA = localStorage.getItem(V2_APPLICATIONS_KEY);
        if (rawA) {
          const apps: V2Application[] = JSON.parse(rawA);
          setMap((prev) => {
            const next = { ...prev };
            for (const app of apps) {
              if (!app.sourceKey) continue;
              const existing = next[app.sourceKey];
              if (existing && existing.status !== "not-started") continue;
              const status = v2StatusToV1[app.status ?? ""] ?? "applied";
              next[app.sourceKey] = {
                ...(existing ?? defaultState),
                status,
                resumeReady: existing?.resumeReady ?? !!app.resumeFileName,
                appliedOn: existing?.appliedOn ?? app.dateApplied,
                closesOn: existing?.closesOn ?? (app.deadline || undefined),
                notes: existing?.notes ?? (app.notes || undefined),
              };
            }
            return next;
          });
        }
        localStorage.setItem(V2_RESTORED_KEY, "true");
      }
    } catch {}
    setHydrated(true);
  }, []);

  const persist = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      alert("Your browser storage is full — try deleting an old resume file. 💗");
    }
  };

  useEffect(() => {
    if (hydrated) {
      const stripped: Record<string, JobState> = {};
      for (const [k, v] of Object.entries(map)) stripped[k] = stripForStorage(v);
      persist(KEY, stripped);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, hydrated]);

  useEffect(() => {
    if (hydrated) persist(CUSTOM_KEY, customJobs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customJobs, hydrated]);

  useEffect(() => {
    if (hydrated) persist(ROLES_KEY, rolesByJob);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolesByJob, hydrated]);

  const get = useCallback((id: string): JobState => {
    const s = map[id];
    if (!s) return defaultState;
    const status = safeStatus(s.status);
    const timeline = s.timeline?.map((t) => ({ ...t, status: safeStatus(t.status) }));
    return { ...s, status, resumeReady: !!s.resumeReady, timeline };
  }, [map]);

  const update = useCallback((id: string, patch: Partial<JobState>) => {
    if ("resumeFile" in patch) {
      if (patch.resumeFile?.dataUrl) saveResumeData(id, patch.resumeFile.dataUrl).catch(() => {});
      if (!patch.resumeFile) deleteResumeData(id).catch(() => {});
    }
    if ("coverLetter" in patch) {
      const clKey = coverLetterKey(id);
      if (patch.coverLetter?.dataUrl) saveResumeData(clKey, patch.coverLetter.dataUrl).catch(() => {});
      if (!patch.coverLetter) deleteResumeData(clKey).catch(() => {});
    }
    setMap((prev) => {
      const current = prev[id] ?? defaultState;
      const next: JobState = { ...current, ...patch };
      // auto-timeline on status change
      if (patch.status && patch.status !== current.status) {
        const today = new Date().toISOString().slice(0, 10);
        next.timeline = [...(current.timeline ?? []), { date: today, status: patch.status }];
        if (patch.status === "applied" && !next.appliedOn) next.appliedOn = today;
      }
      return { ...prev, [id]: next };
    });
  }, []);

  const addCustomJob = useCallback((job: Omit<Job, "id"> & { id?: string }) => {
    const id = job.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setCustomJobs((prev) => [...prev, { ...job, id } as Job]);
    return id;
  }, []);

  const removeCustomJob = useCallback((id: string) => {
    setCustomJobs((prev) => prev.filter((j) => j.id !== id));
    deleteResumeData(id).catch(() => {});
    deleteResumeData(coverLetterKey(id)).catch(() => {});
    setMap((prev) => {
      const rest: Record<string, JobState> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (k !== id && !k.startsWith(`${id}::`)) rest[k] = v;
        else if (k.startsWith(`${id}::`)) deleteResumeData(k).catch(() => {});
      }
      return rest;
    });
    setRolesByJob((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const rolesOf = useCallback((jobId: string): Role[] => rolesByJob[jobId] ?? [], [rolesByJob]);

  const addRole = useCallback((jobId: string, role: Omit<Role, "id">) => {
    const id = `role-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setRolesByJob((prev) => ({ ...prev, [jobId]: [...(prev[jobId] ?? []), { ...role, id }] }));
    return id;
  }, []);

  const updateRole = useCallback((jobId: string, roleId: string, patch: Partial<Omit<Role, "id">>) => {
    setRolesByJob((prev) => ({
      ...prev,
      [jobId]: (prev[jobId] ?? []).map((r) => (r.id === roleId ? { ...r, ...patch } : r)),
    }));
  }, []);

  const removeRole = useCallback((jobId: string, roleId: string) => {
    setRolesByJob((prev) => ({ ...prev, [jobId]: (prev[jobId] ?? []).filter((r) => r.id !== roleId) }));
    const key = roleKey(jobId, roleId);
    deleteResumeData(key).catch(() => {});
    deleteResumeData(coverLetterKey(key)).catch(() => {});
    setMap((prev) => {
      const { [roleKey(jobId, roleId)]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const reset = useCallback(() => setMap({}), []);

  return {
    get,
    update,
    reset,
    addCustomJob,
    removeCustomJob,
    customJobs,
    rolesByJob,
    rolesOf,
    addRole,
    updateRole,
    removeRole,
    map,
    hydrated,
  };
}
