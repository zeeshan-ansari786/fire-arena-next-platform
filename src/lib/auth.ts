import {betterAuth} from "better-auth";import {drizzleAdapter} from "better-auth/adapters/drizzle";import {emailOTP} from "better-auth/plugins/email-otp";import {db,hasDatabase} from "@/db";import * as schema from "@/db/schema";import {sendMail} from "./mail";import {passwordOk} from "./domain";
export const auth=hasDatabase&&db?betterAuth({database:drizzleAdapter(db,{provider:"pg",schema}),secret:process.env.BETTER_AUTH_SECRET,baseURL:process.env.BETTER_AUTH_URL,
user:{additionalFields:{role:{type:"string",required:false,defaultValue:"player",input:false},username:{type:"string",required:false},gameUid:{type:"string",required:false},bio:{type:"string",required:false},preferredMode:{type:"string",required:false},language:{type:"string",required:false,defaultValue:"en"},profilePublic:{type:"boolean",required:false,defaultValue:true},banned:{type:"boolean",required:false,defaultValue:false,input:false}}},
emailAndPassword:{enabled:true,minPasswordLength:10,requireEmailVerification:true,revokeSessionsOnPasswordReset:true,sendResetPassword:async({user,url})=>{await sendMail(user.email,"Reset your Fire Arena password",`Reset link (1 hour): ${url}`)}},
emailVerification:{sendOnSignUp:true,autoSignInAfterVerification:true},
session:{expiresIn:60*60*24*7,updateAge:60*60*24,cookieCache:{enabled:false}},
rateLimit:{enabled:true,window:60,max:20},
plugins:[emailOTP({sendVerificationOnSignUp:true,overrideDefaultEmailVerification:true,disableSignUp:true,otpLength:6,expiresIn:300,allowedAttempts:3,storeOTP:"hashed",rateLimit:{window:60,max:3},sendVerificationOTP:async({email,otp,type})=>{await sendMail(email,"Your Fire Arena code",`Your ${type} code is ${otp}. It expires in 5 minutes. Never share it.`)}})]}
):null;
export async function getSession(headers:Headers){if(!auth)return null;try{return await auth.api.getSession({headers})}catch{return null}}
export {passwordOk};
