export function makeMutation<Arg, Res>(fn: (arg: Arg) => Promise<Res>) {
  return function (_key: string, { arg }: { arg: Arg }) {
    return fn(arg);
  };
}
