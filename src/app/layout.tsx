import "./globals.css"; import type {Metadata} from "next"; import {Header} from "@/components/header"; import {Footer} from "@/components/footer";
export const metadata:Metadata={title:"Fire Arena — Free Fire Tournaments",description:"Custom-room tournaments, timed room release, transparent points and verified results.",robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" data-theme="purple" suppressHydrationWarning><body><Header/><main>{children}</main><Footer/></body></html>}
