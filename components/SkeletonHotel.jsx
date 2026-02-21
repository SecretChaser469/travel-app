import React from 'react'

export default function SkeletonHotel(){
  return (
    <div className="p-3 rounded-md bg-white/3 flex items-start gap-3">
      <div className="w-20 h-14 skeleton rounded-md flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/3 skeleton rounded"></div>
        <div className="h-3 w-1/2 skeleton rounded"></div>
        <div className="h-3 w-1/4 skeleton rounded"></div>
      </div>
    </div>
  )
}
