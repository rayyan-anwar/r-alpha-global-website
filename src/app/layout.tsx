import type { ReactNode } from "react";
import { SiteNavigation, SiteFooter } from "@/components/site-navigation";
import "./globals.css";
export const metadata={title:"R-Alpha | Engineering Tomorrow. Creating Possibilities.",description:"Engineering Tomorrow. Creating Possibilities. Explore the R-Alpha ecosystem of technology and venture concepts.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body><SiteNavigation/>{children}<SiteFooter/></body></html>}