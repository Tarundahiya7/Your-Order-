import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import CartDrawer from '../components/ui/CartDrawer'

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 animate-fade-in">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}