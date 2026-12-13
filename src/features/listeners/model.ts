export type Listener = {
  id: string;
  name: string;
  address: string;
  port: number;
  pid: number;
  memory: number;
  cpu: number;
  stoppable: boolean;
};
declare global {
  interface Window {
    pilot: {
      list: () => Promise<Listener[]>;
      stop: (id: string) => Promise<void>;
    };
  }
}
export const local = (r: Listener) =>
  r.address.startsWith("127.") || r.address === "[::1]";
export function filterRows(
  rows: Listener[],
  query: string,
  scope: string,
  pins: number[],
) {
  return rows.filter(
    (r) =>
      (scope === "All" ||
        (scope === "Pinned"
          ? pins.includes(r.port)
          : scope === "Loopback"
            ? local(r)
            : !local(r))) &&
      [r.name, r.pid, r.port, r.address]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
}
