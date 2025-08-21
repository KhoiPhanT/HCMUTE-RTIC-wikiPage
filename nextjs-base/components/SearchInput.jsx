import { Search } from "lucide-react"

export default function SearchInput({ placeholder, value, onChange }) {
  return (
    <div className="relative flex items-center">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full py-1.5 pl-4 pr-10 text-sm border border-gray-700 rounded-lg 
                   bg-gray-800 text-gray-200 placeholder-gray-500
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="absolute right-3 pointer-events-none">
        <Search className="text-gray-500" size={18} />
      </div>
    </div>
  )
}
