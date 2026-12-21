import Code from "@/design/components/Code";
import Codeblock from "@/design/components/Codeblock";

export default function PageInstallation() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-3xl font-medium">Install Valkyrie</h2>
      <p>Get started with Valkyrie by running the following command in your project.</p>
      <Codeblock>npm install @sippy-platform/valkyrie</Codeblock>
      <h3 className="font-display text-2xl font-medium">Importing icons</h3>
      <p>
        Import the <Code>Valkyrie</Code> component and the icons you need from the main entry. Your bundler only
        includes the icons you import.
      </p>
      <Codeblock>{`import Valkyrie, { viXmark } from "@sippy-platform/valkyrie";`}</Codeblock>
      <p>Every icon also has its own path. Both paths give you the same icon.</p>
      <Codeblock>{`import { viXmark } from "@sippy-platform/valkyrie/icons/xmark";`}</Codeblock>
      <p>
        If you ever find yourself needing the entire set, import the <Code>valkyrieSet</Code>.
      </p>
      <Codeblock>{`import { valkyrieSet } from "@sippy-platform/valkyrie/set";`}</Codeblock>
      <h3 className="font-display text-2xl font-medium">Including the styling</h3>
      <p>Next, import the style for Valkyrie into your project's CSS file.</p>
      <Codeblock>@import '@sippy-platform/valkyrie/valkyrie.css';</Codeblock>
      <p>
        Now you can use the <Code>Valkyrie</Code> component wherever you like.
      </p>
      <h3 className="font-display text-2xl font-medium">Overriding the styling</h3>
      <p>
        All of Valkyrie's styling lives in the <Code>valkyrie</Code> cascade layer. Any CSS of your own that isn't in a
        layer always wins over it, no matter how specific the selector is, so you never need <Code>!important</Code> to
        restyle an icon.
      </p>
      <p>
        If your project uses cascade layers itself, decide where Valkyrie goes by declaring the order of your layers
        before any imports. Layers that are declared later win over earlier ones.
      </p>
      <h4 className="font-display text-xl font-medium">Tailwind CSS</h4>
      <p>
        Tailwind CSS puts its styling in layers as well. Place Valkyrie between Tailwind's base styles and its
        utilities, so utility classes like <Code>size-6</Code> or <Code>align-middle</Code> can restyle your icons.
      </p>
      <Codeblock>
        {`@layer theme, base, valkyrie, components, utilities;

@import 'tailwindcss';
@import '@sippy-platform/valkyrie/valkyrie.css';`}
      </Codeblock>
    </div>
  );
}
