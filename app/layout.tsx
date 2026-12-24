import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"Fred's cake",description:"Un carnet gourmand de créations pâtissières : tartes, entremets et trompe-l’œil."};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="fr"><body>{children}</body></html>}
