export type Phase = "extract" | "transform" | "load";

export interface PipelineError {
  id: string;
  phase: Phase;
  message: string;
}

export interface PipelineReport {
  startedAt: string;
  finishedAt: string;
  loaded: string[];
  errors: PipelineError[];
}
