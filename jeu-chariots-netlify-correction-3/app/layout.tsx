import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:"Défi Chariots R489-R485",description:"Jeu multijoueur de révision R489, R485, adéquation et sécurité."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}
