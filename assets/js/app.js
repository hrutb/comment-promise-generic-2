 //

let base_url = `https://jsonplaceholder.typicode.com`;
let comment_url  =`${base_url}/comments`;


const spinner = document.getElementById('spinner');
const commentForm = document.getElementById('commentForm');
const commentContainer = document.getElementById('commentContainer');

const nameControl = document.getElementById('name');
const bodyControl = document.getElementById('body');
const emailControl = document.getElementById('email');

const addComment = document.getElementById('addComment'); 
const updateComment = document.getElementById('updateComment'); 









function tooltip(){ 
      $(function () {
        $('[data-toggle="tooltip"]').tooltip()
      })
}



function snackbar(msg,icon){ 
          swal.fire({
             title:msg,
             icon:icon,
             timer:3000

          })
}


function makeApiCall(method,url,body=null){
       return new Promise((resolve,reject)=>{ 
             let xhr= new XMLHttpRequest(); 
                 xhr.open(method,url,true);
                 xhr.send(body ? JSON.stringify(body) : null);

                 xhr.onload = function(){ 
                     if(xhr.status>=200 && xhr.status<=299){ 
                         let res = JSON.parse(xhr.response);
                         if(method==='GET'){ 
                               resolve(res);
                               tooltip();
                         }else if(method==='POST'){
                             let obj = {...body,id:res.id};
                                 resolve(obj);
                                 tooltip();
                            }else if(method==="PATCH" || method==="PUT"){ 
                                resolve(res);
                                 tooltip();

                            }else{ 
                                 resolve();
                            }
                     }else{ 
                        reject(res);  
                     }
                 }
                 xhr.onerror =  function(){
                           reject(xhr);
                 }
       })
}


function fetchPost(){ 
     makeApiCall("GET", comment_url,null)
     .then((res)=>{ 
          createCards(res)
     })
     .catch((rej)=>{ 
         snackbar('Failed Api call', 'error');
     })
     .finally(()=>{ 
                 spinner.classList.add('d-none');
     })
}
fetchPost();

function createCards(arr){ 
      let res =" "; 
       arr.forEach((ele)=>{ 
               res += `<div class="col-md-4 mb-4" id=${ele.id}>
                       <div class="card h-100">
                        <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${ele.name}">
                            <h5>${ele.name}</h5>
                        </div>
                        <div class="card-body">
                              <h5>Email: <span>${ele.email}</span></h5>
                              <h5>Comment</h5>
                                  <p>${ele.body}</p>
                        </div>
                        <div class="card-footer d-flex justify-content-between align-items-center">
                            <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary" >Edit</button>
                            <button onclick="onRemove(this)" class="btn btn-inline-block btn-outline-warning" >Delete</button>
                        </div>
                    </div>
                </div>`
       })  ; 
       commentContainer.innerHTML =res ;
} 




function onSubmit(eve){ 
       eve.preventDefault(); 
       let newObj= { 
                name:nameControl.value ,
                email:emailControl.value ,
                body:bodyControl.value
                 
       }

       makeApiCall('POST', comment_url,newObj)
       .then(()=>{ 
                     createSingleCard(newObj);
                     snackbar('Comment added successfuly','success');
       })
       .catch((rej)=>{ 
                   snackbar(rej,'error');
       })
       .finally(()=>{ 
           spinner.classList.add('d-none');
       })
}



function   createSingleCard(newObj){
          let div= document.createElement('div');
            div.id= newObj.id; 
            div.className= `col-md-4 mb-4`;
            div.innerHTML= ` <div class="card h-100">
                                <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${newObj.name}">
                                    <h5>${newObj.name}</h5>
                                </div>
                                <div class="card-body">
                                    <h5>Email: <span>${newObj.email}</span></h5>
                                    <h5>Comment</h5>
                                        <p>${newObj.body}</p>
                                </div>
                                <div class="card-footer d-flex justify-content-between align-items-center">
                                    <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary" >Edit</button>
                                    <button onclick="onRemovethis)" class="btn btn-inline-block btn-outline-warning" >Delete</button>
                                </div>
                            </div>`

    commentContainer.prepend(div);
    commentForm.reset();

}





function onRemove(ele){
          let removeId= ele.closest('.col-md-4').id ;
          localStorage.setItem('removeId',removeId);

          let removeUrl =`${comment_url}/${removeId}`;
          Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
            }).then((result) => {
            if (result.isConfirmed) { 
              
                makeApiCall('DELETE',removeUrl , null)
                .then(()=>{ 
                       removeComment();
                       snackbar('successfully delete','success');
                            
                    })
                  .catch(()=>{ 
                       snackbar('Failed to delete','error');
                  })
                  .finally(()=>{ 
                         spinner.classList.add('d-none');
                  })

                }
            });
        }

    function removeComment(){
            let remove = localStorage.getItem('removeId');

             document.getElementById(remove).remove(); 
              
    }    

function onEdit(ele){ 
         let editId= ele.closest('.col-md-4').id ;
          localStorage.setItem('editId',editId);
         
         let editURL =`${comment_url}/${editId}`;

     makeApiCall('GET',editURL,null)
      .then((res)=>{ 
            editComment(res);
            window.scrollTo({top:0,behavior:'smooth'});
      })
      .catch((rej)=>{ 
           snackbar(rej, 'error');
      })
      .finally(()=>{ 
            spinner.classList.add('d-none');
      })
}



function editComment(editObj){ 
       nameControl.value = editObj.name ;
       emailControl.value = editObj.email ;
       bodyControl.value = editObj.body ;
      
       addComment.classList.add('d-none');
       updateComment.classList.remove('d-none');

  }



function onUpdate(){ 
       let updateId= localStorage.getItem('editId');
       let updateUrl =`${comment_url}/${updateId}`;

       let updateObj = { 
                 name:nameControl.value , 
                 email:emailControl.value , 
                 body:bodyControl.value , 
                 
       }


       makeApiCall('PATCH', updateUrl,updateObj)
       .then(()=>{ 
              updateCard(updateObj);
               snackbar('comment updated successfully','success');
            })
       .catch((rej)=>{ 
               snackbar(rej,'error');
             
       })
       .finally(()=>{ 
           spinner.classList.add('d-none');
       })
}



function updateCard(updateObj){ 
       
     let update = localStorage.getItem('editId');
      let div= document.getElementById(update);
       div.innerHTML=   `<div class="card h-100">
                                <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${updateObj.name}">
                                    <h5>${updateObj.name}</h5>
                                </div>
                                <div class="card-body">
                                    <h5>Email: <span>${updateObj.email}</span></h5>
                                    <h5>Comment</h5>
                                        <p>${updateObj.body}</p>
                                </div>
                                <div class="card-footer d-flex justify-content-between align-items-center">
                                    <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary" >Edit</button>
                                    <button onclick="onRemovethis)" class="btn btn-inline-block btn-outline-warning" >Delete</button>
                                </div>
                            </div>` 

       addComment.classList.remove('d-none');
       updateComment.classList.add('d-none');
       commentForm.reset();
       div.scrollIntoView({block:'center',behavior:'smooth'});
}



commentForm.addEventListener('submit', onSubmit);
updateComment.addEventListener('click', onUpdate);