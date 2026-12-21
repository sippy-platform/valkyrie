import { viValkyrieSword, viArrowUp, viMessageSmile } from "@sippy-platform/valkyrie";

import Code from "@/design/components/Code";

import ApiTable from "../playground/ApiTable";
import Playground, { type IIconCssVariables, type IPlaygroundConfig } from "../playground/Playground";

export default function PageRotate() {
  const playgroundConfig: IPlaygroundConfig = {
    icons: [viMessageSmile, viValkyrieSword, viArrowUp],
    properties: [
      {
        label: "Rotate",
        type: "chip",
        name: "rotate",
        values: [0, 45, 90, 135, 180, 225, 270, 315, false],
        default: 90,
      },
    ],
    cssVariables: [
      {
        name: "--vi-transition-duration",
        default: "0.2s",
        description: "How long the transition to a new rotation takes.",
      },
      {
        name: "--vi-transition-timing-function",
        default: "ease-in-out",
        description: "The timing function used for the transition to a new rotation.",
      },
    ],
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-3xl font-medium">Rotate</h2>
      <p>
        With the <Code>rotate</Code> property you can change the default rotation of your icon. You can pass any numeric
        degree value for full flexibility.
      </p>

      <Playground config={playgroundConfig} />

      <h3 className="font-display text-2xl font-medium">API</h3>

      <ApiTable cssVariables={playgroundConfig.cssVariables as IIconCssVariables[]} />
    </div>
  );
}
