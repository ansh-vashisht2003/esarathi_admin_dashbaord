
import { NavLink } from 'react-router-dom'


export default function SidebarMain(){
const linkClass = "block py-3 px-4 rounded hover:bg-gray-100";
return (
<aside className="w-56 bg-white h-screen border-r p-4 flex flex-col justify-between">
<div>
<div className="text-lg font-bold mb-8">Admin</div>
<nav className="space-y-3">
<NavLink to="/" className={linkClass}>Dashboard</NavLink>
<NavLink to="/rides" className={linkClass}>Rides</NavLink>
<div className={linkClass}>Captains</div>
</nav>
</div>
<div className="text-xs text-gray-500">© E-Saarathi</div>
</aside>
)
}