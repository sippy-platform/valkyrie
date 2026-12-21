import { type PropsWithChildren } from "react";

export default function Codeblock({ children, ...props }: PropsWithChildren) {
  return (
    <pre
      className="overflow-x-auto rounded-sm border border-blue-200 bg-blue-100 px-2 py-1.5 font-mono text-sm text-blue-600"
      {...props}
    >
      <code>{children}</code>
    </pre>
  );
}
