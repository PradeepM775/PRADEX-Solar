/*
 PRADEX SOLAR Apps Script backend
 1) Create a Google Sheet and add tabs: Products, Categories, Enquiries,
    Banners, About, Settings, Admins.
 2) Set SPREADSHEET_ID, DRIVE_FOLDER_ID and GOOGLE_CLIENT_ID below.
 3) Add your Google email, role=ADMIN, status=ACTIVE to Admins sheet.
 4) Deploy as Web app: Execute as Me; Who has access: Anyone.
    Admin write actions still require a valid Google ID token and allowlisted email.
*/
const SPREADSHEET_ID = "1GEERNYAXPalFwwaLaD6-sOwGaMPoBDo0uPftLluIJuM";
const DRIVE_FOLDER_ID = "1cdSqw2R4obOgygMMVOPa8xRbVRAH6sl5";
const GOOGLE_CLIENT_ID = "PASTE_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com";
const TAB_HEADERS = {
  Products:["ID","Name","Category","Brand","Model","Price","Discount","Image","Description","Specifications","Stock","Status"],
  Categories:["ID","CategoryName","Image","Description","Status"],
  Enquiries:["ID","CustomerName","Phone","Email","Product","Message","Date","Status"],
  Banners:["ID","Title","Subtitle","Image","ButtonText","ButtonLink","Status"],
  About:["ID","Section","Title","Content","Image","Status"],
  Settings:["Key","Value"],
  Admins:["Email","Role","Status"]
};
function doGet(e){try{const a=(e.parameter.action||"products").toLowerCase();if(a==="products")return json_({ok:true,products:rows_("Products").filter(x=>String(x.Status).toLowerCase()==="published")});if(a==="categories")return json_({ok:true,categories:rows_("Categories").filter(x=>String(x.Status).toLowerCase()!=="hidden")});if(a==="settings")return json_({ok:true,settings:settings_()});if(a==="banners")return json_({ok:true,banners:rows_("Banners").filter(x=>String(x.Status).toLowerCase()==="published")});if(a==="about")return json_({ok:true,about:rows_("About").filter(x=>String(x.Status).toLowerCase()==="published")});return json_({ok:false,error:"Unknown action"});}catch(err){return json_({ok:false,error:String(err)});}}
function doPost(e){try{const p=JSON.parse(e.postData.contents||"{}"),a=p.action;if(a==="enquiry"){const d=p.data||{};if(!d.name||!d.phone||!d.message)throw Error("Name, phone and message are required.");append_("Enquiries",{ID:uid_(),CustomerName:d.name,Phone:d.phone,Email:d.email||"",Product:d.product||"",Message:d.message,Date:new Date(),Status:"New"});return json_({ok:true});}
const email=verifyAdmin_(p.idToken);if(a==="adminLogin")return json_({ok:true,email});
if(a==="adminData")return json_({ok:true,data:{products:rows_("Products"),categories:rows_("Categories"),banners:rows_("Banners"),enquiries:rows_("Enquiries"),settings:settings_()}});
if(a==="create"||a==="update"){const entity=validEntity_(p.entity),d=p.data||{};if(a==="create")d.ID=uid_();upsert_(entity,d);return json_({ok:true});}
if(a==="delete"){const entity=validEntity_(p.entity);deleteById_(entity,p.id);return json_({ok:true});}
if(a==="saveSettings"){Object.entries(p.data||{}).forEach(([k,v])=>setSetting_(k,v));return json_({ok:true});}
if(a==="uploadImage"){const folder=DriveApp.getFolderById(DRIVE_FOLDER_ID),blob=Utilities.newBlob(Utilities.base64Decode(p.base64),p.mimeType||"image/jpeg",p.fileName||"image.jpg"),file=folder.createFile(blob);file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);return json_({ok:true,url:"https://drive.google.com/uc?export=view&id="+file.getId()});}
throw Error("Unknown action");}catch(err){return json_({ok:false,error:String(err)});}}
function verifyAdmin_(token){if(!token)throw Error("Google sign-in required.");const r=UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token="+encodeURIComponent(token),{muteHttpExceptions:true});const t=JSON.parse(r.getContentText());if(!t.email||t.aud!==GOOGLE_CLIENT_ID||t.email_verified!=="true")throw Error("Google account verification failed.");const allowed=rows_("Admins").some(x=>String(x.Email).toLowerCase()===String(t.email).toLowerCase()&&String(x.Role).toUpperCase()==="ADMIN"&&String(x.Status).toUpperCase()==="ACTIVE");if(!allowed)throw Error("This Google account is not an approved PRADEX administrator.");return t.email;}
function ss_(){if(SPREADSHEET_ID.indexOf("PASTE_")===0)throw Error("Configure SPREADSHEET_ID in Apps Script.");return SpreadsheetApp.openById(SPREADSHEET_ID);}
function sheet_(name){const s=ss_().getSheetByName(name);if(!s)throw Error("Missing sheet: "+name);return s;}
function rows_(name){const s=sheet_(name),v=s.getDataRange().getValues();if(v.length<2)return [];const h=v.shift();return v.filter(r=>r.some(x=>x!=="")).map(r=>{const o={};h.forEach((k,i)=>o[k]=r[i] instanceof Date?r[i].toISOString():r[i]);return o;});}
function append_(name,obj){const s=sheet_(name);if(s.getLastRow()===0)s.appendRow(TAB_HEADERS[name]);const h=s.getRange(1,1,1,s.getLastColumn()).getValues()[0];s.appendRow(h.map(k=>obj[k]??""));}
function upsert_(name,obj){const s=sheet_(name),all=s.getDataRange().getValues(),h=all[0],idcol=h.indexOf("ID");if(idcol<0)throw Error("Missing ID column.");let row=-1;for(let i=1;i<all.length;i++)if(String(all[i][idcol])===String(obj.ID))row=i+1;const values=h.map(k=>obj[k]!==undefined?obj[k]:(row>0?all[row-1][h.indexOf(k)]:""));if(row>0)s.getRange(row,1,1,h.length).setValues([values]);else s.appendRow(values);}
function deleteById_(name,id){const s=sheet_(name),v=s.getDataRange().getValues(),i=v[0].indexOf("ID");if(i<0)throw Error("Missing ID column.");for(let r=v.length-1;r>=1;r--)if(String(v[r][i])===String(id)){s.deleteRow(r+1);return;}throw Error("Record not found.");}
function settings_(){const out={};rows_("Settings").forEach(r=>out[r.Key]=r.Value);return out;}
function setSetting_(k,v){const s=sheet_("Settings"),a=s.getDataRange().getValues();for(let i=1;i<a.length;i++)if(String(a[i][0])===k){s.getRange(i+1,2).setValue(v);return;}s.appendRow([k,v]);}
function validEntity_(e){if(!["Products","Categories","Banners"].includes(e))throw Error("Invalid content type.");return e;}
function uid_(){return Utilities.getUuid();}
function json_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function setupSheets(){const ss=ss_();Object.entries(TAB_HEADERS).forEach(([name,headers])=>{let s=ss.getSheetByName(name);if(!s)s=ss.insertSheet(name);if(s.getLastRow()===0)s.appendRow(headers);});}
