import SubHeader from "@/components/SubHeader";
import LoginForm from "@/components/admin/LoginForm";
import AdminEditor from "@/components/admin/AdminEditor";
import { isAuthed } from "@/lib/auth";
import { getEntries } from "@/lib/diary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAuthed();
  const entries = authed ? await getEntries() : [];

  return (
    <div className="min-h-screen bg-off-white">
      <SubHeader />
      <main className="container mx-auto max-w-[860px] px-6 md:px-10 pt-16 pb-32">
        {authed ? <AdminEditor entries={entries} /> : <LoginForm />}
      </main>
    </div>
  );
}
