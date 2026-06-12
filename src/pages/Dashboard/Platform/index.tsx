import { Separator } from '@/components/ui/separator'
import { Main } from '@/layouts/main'
import { Outlet, useLocation } from 'react-router-dom'

export default function PlatformSettings() {
    const location = useLocation()
    const pathname = location.pathname
    console.log(pathname)
    // const currentPage = pathname.split('/').filter(Boolean).pop()

    return (
        <Main>
            <div className='space-y-0.5'>
                {/* <h1 className='text-2xl font-bold tracking-tight md:text-3xl'>
                    {currentPage && `${currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}`}
                </h1>
                <p className='text-muted-foreground'>
                    Manage your platform settings.
                </p> */}
            </div>
            <Separator className='my-4 lg:my-4' />
            <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-y-0 lg:space-x-12'>
                <div className='flex overflow-y-hidden w-full'>
                    <Outlet />
                </div>
            </div>
        </Main>
    )
}
