export type EditMode = "safe" | "suggest";

export interface Edit {
  start: number;
  end: number;
  replacement: string;
  ruleId: string;
  mode: EditMode;
}

export interface Diagnostic {
  ruleId: string;
  mode: EditMode;
  message: string;
  start: number;
  end: number;
  replacement: string;
}

export interface Rule {
  id: string;
  description: string;
  category?: string;
  mode: EditMode;
  check(text: string): Edit[];
}

export interface FixResult {
  output: string;
  applied: Edit[];
  suggested: Edit[];
  /** Alias of `suggested`, for readability at call sites. */
  suggestions: Edit[];
  diagnostics: Diagnostic[];
}
