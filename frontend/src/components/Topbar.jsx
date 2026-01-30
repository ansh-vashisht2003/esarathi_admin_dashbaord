export default function Topbar({ title }){
return (
<div className="flex items-center justify-between px-6 py-4 border-b bg-white">
<h1 className="text-xl font-semibold">{title}</h1>
<div className="text-sm">Logout</div>
</div>
)
}