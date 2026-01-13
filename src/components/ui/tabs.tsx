import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

const Tabs = TabsPrimitive.Root

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className = "", ...props }, ref) => {
  const hasCustomBg = className.includes('bg-')
  const baseClasses = hasCustomBg 
    ? 'inline-flex h-10 items-center justify-start rounded-md p-1 text-gray-500'
    : 'inline-flex h-10 items-center justify-start rounded-md p-1 text-gray-500 bg-gray-100'
  return (
    <TabsPrimitive.List
      ref={ref}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  )
})
TabsList.displayName = TabsPrimitive.List.displayName

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className = "", ...props }, ref) => {
  const hasCustomActive = className.includes('data-[state=active]')
  const baseClasses = hasCustomActive
    ? 'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all outline-none focus:outline-none focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50'
    : 'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all outline-none focus:outline-none focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-950 data-[state=active]:shadow-sm'
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className = "", ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={`mt-2 outline-none focus:outline-none focus-visible:outline-none ${className}`}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsList, TabsTrigger, TabsContent }
