import { Separator } from "@base-ui/react";
import { type PaginationProps } from "@mui/material";
import usePagination from "@mui/material/usePagination";
import Valkyrie, { viArrowLeft, viArrowRight, viEllipsisH } from "@sippy-platform/valkyrie";

import { Button } from "./Button";

export function Pagination(props: PaginationProps) {
  const { items } = usePagination(props);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      {items.map(({ page, selected, type, disabled, ...props }, key) => {
        switch (type) {
          case "page":
            return (
              <Button
                size="sm"
                icon
                variant={selected ? "primary" : "secondary"}
                plain={!selected}
                disabled={disabled}
                aria-label={`Page ${page}`}
                aria-current={selected ? "page" : undefined}
                {...props}
                key={key}
              >
                {page}
              </Button>
            );
          case "previous":
            return (
              <Button size="sm" variant="secondary" plain disabled={disabled} {...props} key={key}>
                <Valkyrie icon={viArrowLeft} /> Prev
              </Button>
            );
          case "next":
            return (
              <Button size="sm" variant="secondary" plain disabled={disabled} {...props} key={key}>
                Next <Valkyrie icon={viArrowRight} />
              </Button>
            );
          case "start-ellipsis":
          case "end-ellipsis":
            return (
              <span key={key} aria-hidden className="flex size-7.5 items-center justify-center text-zinc-500">
                <Valkyrie icon={viEllipsisH} />
              </span>
            );
        }

        return <Separator orientation="vertical" className="w-px bg-zinc-300" key={key} />;
      })}
    </nav>
  );
}
