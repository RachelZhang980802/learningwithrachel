import type { Metadata } from "next";
import "./globals.css";
import "./student-workspace.css";
import "./grammar-theme.css";
import "./editable-text.css";
import "./article-one-quiz.css";
import "./reading-deeper.css";
import "./grammar-study.css";
import "./grammar-source-pages.css";
import "./grammar-exercise-text.css";
import { EditableTextLayer } from "./EditableTextLayer";
import { UniversityFooter } from "./UniversityFooter";

export const metadata: Metadata = {
  title: "Learning with Rachel",
  description: "Reading, writing, and culture learning resources with Rachel.",
  icons: {
    icon: "/favicon.svg?v=20261102-cat3",
    shortcut: "/favicon.svg?v=20261102-cat3",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/western-culture/shared-footer.css" />
        <link rel="stylesheet" href="/site-navigation-type.css" />
        <link rel="preconnect" href="https://assets.negentropylearning.com.cn" crossOrigin="anonymous" />
      </head>
      <body className="antialiased"><EditableTextLayer>{children}</EditableTextLayer><UniversityFooter /></body>
    </html>
  );
}
