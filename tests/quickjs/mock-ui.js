class Form {
 constructor(){this.buttons=[];}
 title(s){this.heading=s;return this;}
 body(s){this.detail=s;return this;}
 button(s){this.buttons.push(s);return this;}
 button1(s){this.buttons[0]=s;return this;}
 button2(s){this.buttons[1]=s;return this;}
 dropdown(){return this;}
 slider(){return this;}
 toggle(){return this;}
 async show(p){
  const env=globalThis.sim;
  env.forms.push({name:p.name,title:this.heading,body:this.detail,buttons:this.buttons});
  return env.answers.shift()??{canceled:true};
 }
}
export class ActionFormData extends Form{}
export class ModalFormData extends Form{}
export class MessageFormData extends Form{}
