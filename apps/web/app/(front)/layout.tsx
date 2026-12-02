import { Footer } from '@/modules/cores/components/layout/footer';
import { Header } from '@/modules/cores/components/layout/header';

export default function FrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
