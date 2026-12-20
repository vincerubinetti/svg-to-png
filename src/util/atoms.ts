import type { PrimitiveAtom, SetStateAction } from "jotai";
import { atom, getDefaultStore } from "jotai";
import z from "zod";

/** convenience atom getter */
export const getAtom = <Value>(atom: PrimitiveAtom<Value>) =>
  getDefaultStore().get(atom);

/** convenience atom setter */
export const setAtom = <Value>(
  atom: PrimitiveAtom<Value>,
  update: SetStateAction<Value>,
) => {
  getDefaultStore().set(atom, update);
  return getAtom(atom);
};

/**
 * atom with persistence and validation
 * https://jotai.org/docs/guides/persistence
 */
export const atomWithStorage = <Value>(
  key: string,
  initial: Value,
  schema: z.ZodType<Value>,
) => {
  /** read and validate initial value from localStorage */
  const storage = window.localStorage.getItem(key);
  if (storage) {
    const parsed = JSON.parse(storage);
    const result = schema.safeParse(parsed);
    if (result.success) initial = result.data;
    else console.error(z.prettifyError(result.error));
  }

  /** raw atom value */
  const base = atom(initial);

  /** derived atom that syncs with localStorage */
  const derived: PrimitiveAtom<Value> = atom(
    /** get current value like normal */
    (get) => get(base),
    /** set new value and sync with localStorage */
    (get, set, update) => {
      set(base, update);
      const nextValue = get(base);
      localStorage.setItem(key, JSON.stringify(nextValue));
    },
  );

  return derived;
};
