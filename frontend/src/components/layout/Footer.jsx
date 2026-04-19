export default function Footer() {
  return (
    <footer className="bg-dark text-gray-400 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-sm">🍽️</span>
          </div>
          <span className="text-white font-display font-semibold">YourOrder</span>
        </div>
        <p className="text-sm text-center">Scan. Order. Enjoy. — © {new Date().getFullYear()} YourOrder</p>
        <div className="flex gap-4 text-sm">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Help</a>
        </div>
      </div>
    </footer>
  )
}