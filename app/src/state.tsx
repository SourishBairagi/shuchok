import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import type { Lang, Text } from './questions';
import type { Role } from './strings';

// Kept in memory only: closing the app forgets every answer.
type State = {
  lang: Lang; setLang: (l: Lang) => void;
  role: Role | null; setRole: (r: Role) => void;
  age: number | null; setAge: (a: number) => void;
  answers: Record<string, number>; answer: (id: string, value: number) => void;
  reset: () => void;
  t: (text: Text) => string;
};
const Context = createContext<State | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('bn');
  const [role, setRole] = useState<Role | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const value = useMemo<State>(() => ({
    lang, setLang, role, setRole, age, setAge, answers,
    answer: (id, v) => setAnswers((a) => ({ ...a, [id]: v })),
    reset: () => { setRole(null); setAge(null); setAnswers({}); },
    t: (text) => text[lang],
  }), [lang, role, age, answers]);
  return <Context value={value}>{children}</Context>;
}

export function useApp() {
  const s = use(Context);
  if (!s) throw new Error('useApp needs StateProvider');
  return s;
}
