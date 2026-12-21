import Code from "@/design/components/Code";
import Codeblock from "@/design/components/Codeblock";

export default function PageAccessibility() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-3xl font-medium">Accessibility</h2>
      <p>
        Most icons sit next to text that already says what they mean, so Valkyrie hides icons from screen readers by
        default with <Code>aria-hidden="true"</Code>.
      </p>
      <Codeblock>{`<button>
  <Valkyrie icon={viTrashCan} /> Delete
</button>`}</Codeblock>
      <h3 className="font-display text-2xl font-medium">Icons with a meaning of their own</h3>
      <p>
        When an icon is the only thing that tells people what something does, give it a label with{" "}
        <Code>aria-label</Code>, <Code>aria-labelledby</Code>, or <Code>title</Code>. Valkyrie then gives the icon the{" "}
        <Code>img</Code> role, so screen readers announce it by that label.
      </p>
      <Codeblock>{`<button>
  <Valkyrie icon={viTrashCan} aria-label="Delete" />
</button>`}</Codeblock>
      <p>
        A <Code>title</Code> also shows a tooltip when hovering over the icon. Use <Code>aria-label</Code> when you only
        want the label to be read out.
      </p>
      <h3 className="font-display text-2xl font-medium">Overriding the defaults</h3>
      <p>
        If you pass <Code>role</Code> or <Code>aria-hidden</Code> yourself, Valkyrie uses your value instead of its own.
      </p>
      <h3 className="font-display text-2xl font-medium">Reduced motion</h3>
      <p>
        When someone has asked their device to reduce motion, the <Code>spin</Code>, <Code>beat</Code>,{" "}
        <Code>fade</Code>, and <Code>bounce</Code> animations don't play, and changes to <Code>rotate</Code> happen
        without a transition.
      </p>
    </div>
  );
}
