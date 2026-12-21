type EditMode = "safe" | "suggest";
interface Edit {
    start: number;
    end: number;
    replacement: string;
    ruleId: string;
    mode: EditMode;
}
interface Diagnostic {
    ruleId: string;
    mode: EditMode;
    message: string;
    start: number;
    end: number;
    replacement: string;
}
interface Rule {
    id: string;
    description: string;
    mode: EditMode;
    check(text: string): Edit[];
}
interface FixResult {
    output: string;
    applied: Edit[];
    suggested: Edit[];
    diagnostics: Diagnostic[];
}

declare function runTidytext(text: string, rules: readonly Rule[]): FixResult;

declare const doubleSpaceRule: Rule;

declare const spaceBeforePunctRule: Rule;

declare const pronounIRule: Rule;

export { doubleSpaceRule, pronounIRule, runTidytext, spaceBeforePunctRule };
export type { Diagnostic, Edit, EditMode, FixResult, Rule };
