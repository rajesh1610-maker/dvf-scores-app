import React from 'react'
import { MenuBar } from './MenuBar'
import { Outlet } from 'react-router-dom'

export const Layout = () => {
  return (
    <div className="flex min-h-screen w-full bg-[#F5F5F5]">
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center gap-2">
          <MenuBar />
        </header>
        <main className="flex-1 p-6 bg-[#F5F5F5]">{<Outlet />}</main>
      </div>
    </div>
  )
}

