type Options = Record<string, unknown>;
export function resolveStyle(id: string): { look: string } | undefined;
export function ao(
  topic: string,
  audience: string,
  count: number,
  options: Options,
  used: string[],
  duration: number,
): string;
export function ho(
  idea: unknown,
  count: number,
  note: string,
  options: Options,
  draft: string,
  product?: object,
  length?: object,
  exact?: string[],
  previous?: object,
): string;
export function Oi(text: string, count: number): string[];
export function zi(text: string, pace: string): { seconds: number };
export function Ui(seconds: number, pace: string, limit: number): number;
export function gs(
  group: object[],
  previous: object | undefined,
  options: Options,
  script: object[],
  examples: number,
): string;
export function ms(build: (examples: number) => string): string;
