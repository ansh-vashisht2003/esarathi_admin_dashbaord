export default function RideRow({ ride, onSelect }){
return (
<tr className="hover:bg-gray-50 cursor-pointer" onClick={() => onSelect(ride)}>
<td className="p-3">{ride.pickup}</td>
<td className="p-3">{ride.destination}</td>
<td className="p-3">₹{ride.fare}</td>
<td className="p-3">{ride.status}</td>
</tr>
)
}