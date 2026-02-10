import commonAPI from "./commonAPI";
import serverURL from "./serverURL";

export const UserLogin=(data:any)=>{
    return commonAPI("POST",serverURL+"/api/user/add",data)
}

export const addMessage=(data:any)=>{
    return commonAPI("POST",serverURL+"/api/message/add",data)
}

export const getMessages=()=>{
    return commonAPI("GET",serverURL+"/api/message","")
}

export const deleteMessage=(id:number)=>{
    return commonAPI("DELETE",serverURL+`/api/message/${id}`, null)
}

export const updateMessage=(id:number, data:any)=>{
    return commonAPI("PUT",serverURL+`/api/message/${id}`, data)
}