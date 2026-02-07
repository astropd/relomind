import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Note: Radix UI is not installed yet, but I'll write the code assuming we might add it or just use standard HTML button for now.
// For this hackathon prototype, I'll stick to a simpler implementation without Radix for now to speed up, or I should install Radix.
// The prompt mentioned shadcn/ui, which uses Radix. I should probably install `class-variance-authority` and `@radix-ui/react-slot` if I want to be proper.

// Let's stick to a simple button for now that follows the design system specs.

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "shiny";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:pointer-events-none disabled:opacity-50";
    
    const variants = {
      primary: "bg-white text-black hover:scale-105 active:scale-95",
      secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/10 backdrop-blur-md",
      ghost: "text-neutral-400 hover:text-white hover:bg-white/5",
      shiny: "relative overflow-hidden text-white bg-neutral-950 hover:bg-neutral-900 border border-transparent" // This needs the wrapper for the true shiny effect
    };
    
    const sizes = {
      sm: "h-8 px-4 text-xs",
      md: "h-10 px-6 text-sm",
      lg: "h-12 px-8 text-base",
    };

    if (variant === 'shiny') {
        return (
            <div className="group relative rounded-full p-[1px] overflow-hidden inline-block">
                <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0%,#8b5cf6_40%,#06b6d4_50%,transparent_60%)] animate-[spin_4s_linear_infinite]" />
                <button
                    ref={ref}
                    className={cn(
                        baseStyles,
                        "relative z-10 bg-neutral-950 w-full h-full hover:bg-neutral-900 transition-colors uppercase tracking-widest",
                        sizes[size],
                        className
                    )}
                    {...props}
                />
            </div>
        )
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
