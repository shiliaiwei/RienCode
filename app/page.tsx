import { auth } from "@/auth";
import type { Metadata } from "next";
import ValleyHome from "@/components/ValleyHome";
import Courses from "@/components/Courses";
import "./valley-home.css";

export const metadata: Metadata = {
  title: "RienCode | Learn to code with RienCode",
  description: "Browse HTML, CSS and JavaScript lessons. Sign in to practice and save your work.",
};

export default async function Page() {
  const signedIn=!!(await auth())?.user?.id;
  return (
    <ValleyHome signedIn={signedIn}>
      <Courses />
    </ValleyHome>
  );
}
