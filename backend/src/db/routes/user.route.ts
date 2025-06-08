import express, { Request, Response } from "express";
import {createUser} from "../repository/user.repository";
import { DATABASE_NAME, getCollection } from "../connection";
import { comparePasswords, hashPassword } from "../../utils/password";
import { error } from "console";
import { signJwt } from "../../utils/jwt";

const router = express.Router();

router.post("/register", async (req: Request, res: Response) =>{
    try{
        const {email, name, password} = req.body;
        const usersCollection = await getCollection(DATABASE_NAME, "User");
        const existing = await usersCollection.findOne({ email });
    
        if (existing) {
            res.status(400).json({ error: "User already exists" });
            return;
        }
        const hashedPassword = await hashPassword(password);
        const newUser = { email, name, password: hashedPassword };

        const savedUser = await createUser(newUser);
        res.status(200).json({
            _id: savedUser._id, 
            email: savedUser.email, 
            name: savedUser.name, 
            password: savedUser.password
        })
    }
    catch(error){
        console.error("Registration error:", error);
        res.status(500).json({ error: "Registration failed" });
    }
})
router.post("/login", async (req: Request, res: Response)=>{
    try{
        const {email, password} = req.body;
        const usersCollection = await getCollection(DATABASE_NAME, "User");
        const user = await usersCollection.findOne({ email });

        //compare password 
        if(!user || !(await comparePasswords(password, user.password))){
            res.status(400).json({error: "invalid credentials"})
            return;
        }
        const token = signJwt({ email: user.email, id: user._id }, "1h");
        res.status(200).json({_token: token, email: email, name: user.name});
    }catch(error){
        console.error("Login error:", error);
        res.status(500).json({ error: "Login failed" });
    }
})
export default router;
