import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-none border-b border-white/10 bg-transparent px-0 py-2 text-base shadow-none transition-[color,box-shadow,border-color] duration-300 outline-none selection:bg-primary/20 selection:text-primary file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-transparent font-medium",
        "focus-visible:border-primary focus-visible:ring-0 focus-visible:outline-none focus:border-primary focus:ring-0",
        "aria-invalid:border-destructive aria-invalid:ring-0 dark:aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
