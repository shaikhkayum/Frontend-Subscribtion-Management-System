import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';

function App() {

const [subscriptions, setSubscriptions] = useState([]);
const [showModal, setShowModal] = useState(false);
const [editId, setEditId] = useState(null);

const [formData, setFormData] = useState({
user_email:'',
plan_name:'',
start_date:'',
end_date:'',
monthly_cost:'',
status:'Active'
});

const fetchSubscriptions = async () =>{
try{
const res = await axios.get('http://localhost:5000/api/subscriptions');
setSubscriptions(res.data);
}
catch(err){
toast.error("Data load nahi ho paya!");
}
}

useEffect(()=>{
fetchSubscriptions();
},[])

const calculateRemainingDays=(endDate)=>{
const today=new Date();
const end=new Date(endDate);
const diffTime=end-today;
return Math.ceil(diffTime/(1000*60*60*24));
}

const handleSave=async(e)=>{
e.preventDefault();

if(!formData.user_email.includes('@'))
return toast.error("Valid email zaruri hai!");

if(new Date(formData.end_date)<new Date(formData.start_date))
return toast.error("End date galat hai!");

if(formData.monthly_cost<0)
return toast.error("Cost negative nahi ho sakti!");

try{

if(editId){

await axios.put(`http://localhost:5000/api/subscriptions/${editId}`,formData);
toast.success("Subscription updated!");

}else{

await axios.post('http://localhost:5000/api/subscriptions',formData);
toast.success("Subscription saved!");

}

closeModal();
fetchSubscriptions();

}
catch(err){
toast.error("Process failed!");
}
}

const handleDelete=async(id)=>{

if(window.confirm("Are you sure you want to delete this?")){

try{

await axios.delete(`http://localhost:5000/api/subscriptions/${id}`);
toast.success("Subscription deleted!");
fetchSubscriptions();

}
catch(err){
toast.error("Delete error!");
}

}

}

const handleEditClick=(sub)=>{

setEditId(sub.subscription_id);

setFormData({
user_email:sub.user_email,
plan_name:sub.plan_name,
start_date:sub.start_date?.split('T')[0],
end_date:sub.end_date?.split('T')[0],
monthly_cost:sub.monthly_cost,
status:sub.status
});

setShowModal(true);

}

const closeModal=()=>{
setShowModal(false);
setEditId(null);
setFormData({
user_email:'',
plan_name:'',
start_date:'',
end_date:'',
monthly_cost:'',
status:'Active'
});
}

return(

<div style={{
display:"flex",
justifyContent:"center",
alignItems:"flex-start",
minHeight:"100vh",
background:"#f5f5f5",
paddingTop:"40px",
fontFamily:"Arial"
}}>

<div style={{
width:"850px",
background:"white",
padding:"30px",
borderRadius:"10px",
boxShadow:"0 0 10px rgba(0,0,0,0.1)"
}}>

<Toaster/>

<h2 style={{textAlign:"center",marginBottom:"20px"}}>
Subscription Management System
</h2>

<div style={{textAlign:"right",marginBottom:"15px"}}>

<button
onClick={()=>setShowModal(true)}
style={{
padding:"8px 16px",
background:"#4CAF50",
color:"white",
border:"none",
borderRadius:"5px",
cursor:"pointer"
}}
>
Add New
</button>

</div>

<table style={{
width:"100%",
borderCollapse:"collapse"
}}>

<thead>

<tr style={{background:"#f2f2f2"}}>

<th style={th}>Email</th>
<th style={th}>Plan</th>
<th style={th}>Cost</th>
<th style={th}>Remaining Days</th>
<th style={th}>Status</th>
<th style={th}>Actions</th>

</tr>

</thead>

<tbody>

{subscriptions.map((sub)=>{

const daysLeft=calculateRemainingDays(sub.end_date);

return(

<tr key={sub.subscription_id}>

<td style={td}>{sub.user_email}</td>
<td style={td}>{sub.plan_name}</td>
<td style={td}>₹{sub.monthly_cost}</td>

<td style={td}>
{daysLeft>0?daysLeft:0} Days
</td>

<td style={td}>

<span style={{
background:daysLeft<0?"red":"#4CAF50",
color:"white",
padding:"4px 8px",
borderRadius:"5px",
fontSize:"12px"
}}>

{daysLeft<0?"Expired":sub.status}

</span>

</td>

<td style={td}>

<button
onClick={()=>handleEditClick(sub)}
style={{
marginRight:"6px",
padding:"5px 10px",
background:"#2196F3",
color:"white",
border:"none",
borderRadius:"4px",
cursor:"pointer"
}}
>
Edit
</button>

<button
onClick={()=>handleDelete(sub.subscription_id)}
style={{
padding:"5px 10px",
background:"#f44336",
color:"white",
border:"none",
borderRadius:"4px",
cursor:"pointer"
}}
>
Delete
</button>

</td>

</tr>

)

})}

</tbody>

</table>


{showModal &&(

<div style={{
position:'fixed',
top:0,
left:0,
width:'100%',
height:'100%',
background:'rgba(0,0,0,0.5)',
display:'flex',
justifyContent:'center',
alignItems:'center'
}}>

<div style={{
background:'white',
padding:'20px',
borderRadius:'8px',
minWidth:'320px'
}}>

<h3>{editId?'Edit Subscription':'Add New Subscription'}</h3>

<form onSubmit={handleSave} style={{
display:'flex',
flexDirection:'column',
gap:'10px'
}}>

<input type="email" placeholder="Email"
value={formData.user_email}
onChange={e=>setFormData({...formData,user_email:e.target.value})}
required/>

<input type="text" placeholder="Plan Name"
value={formData.plan_name}
onChange={e=>setFormData({...formData,plan_name:e.target.value})}
required/>

<label>Start Date</label>

<input type="date"
value={formData.start_date}
onChange={e=>setFormData({...formData,start_date:e.target.value})}
required/>

<label>End Date</label>

<input type="date"
value={formData.end_date}
onChange={e=>setFormData({...formData,end_date:e.target.value})}
required/>

<input type="number" placeholder="Monthly Cost"
value={formData.monthly_cost}
onChange={e=>setFormData({...formData,monthly_cost:e.target.value})}
required/>

<select
value={formData.status}
onChange={e=>setFormData({...formData,status:e.target.value})}
>

<option value="Active">Active</option>
<option value="Expired">Expired</option>
<option value="Cancelled">Cancelled</option>

</select>

<div style={{display:'flex',gap:'10px',marginTop:'10px'}}>

<button type="submit"
style={{
background:'#4CAF50',
color:'white',
border:'none',
padding:'8px',
cursor:'pointer'
}}
>
{editId?'Update':'Save'}
</button>

<button type="button"
onClick={closeModal}
style={{padding:'8px'}}
>
Cancel
</button>

</div>

</form>

</div>

</div>

)}

</div>

</div>

);

}

const th={
padding:"10px",
borderBottom:"1px solid #ddd",
textAlign:"left"
}

const td={
padding:"10px",
borderBottom:"1px solid #eee"
}

export default App;