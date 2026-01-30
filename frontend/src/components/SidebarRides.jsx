export default function SidebarRides({ ride }){
if(!ride) return (
<aside className="w-64 bg-white h-screen border-l p-4">
<div className="text-gray-500">Select a ride to view details</div>
</aside>
)


return (
<aside className="w-64 bg-white h-screen border-l p-4">
<h3 className="text-lg font-semibold mb-2">Ride Details</h3>
<div className="space-y-2 text-sm">
<div><b>Pickup:</b> {ride.pickup}</div>
<div><b>Destination:</b> {ride.destination}</div>
<div><b>Fare:</b> ₹{ride.fare}</div>
<div><b>Status:</b> {ride.status}</div>
<div><b>Distance:</b> {ride.distance} m</div>
<div><b>Duration:</b> {ride.duration} s</div>
<div><b>OTP:</b> {ride.otp}</div>
</div>
</aside>
)
}