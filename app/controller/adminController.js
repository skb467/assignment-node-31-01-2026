require('dotenv').config();
const UserModel = require('../model/user');
const { hashedPassword, comparePassword } = require('../helper/hashedPassword');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs')
const cloudinary = require('../helper/cloudinary')
const fs = require('fs');
const BlogModel = require('../model/blog');

class AdminController {

    async home(req, res) {
        try {
            res.render('index', {
                title: 'Home Page'
            })

        } catch (error) {
            console.log(error);

        }
    }

    async signUp(req, res) {
        try {
            res.render('signup', {
                title: 'Sign Up Page'
            })

        } catch (error) {
            console.log(error);

        }
    }

    async register(req, res) {
        try {
            // console.log(req.body);
            const { name, email, password, phone } = req.body
            if (!name || !email || !password || !phone) {
                return res.status(400).json({ message: "All fields are required" })
            }
            const existingUser = await UserModel.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "User already exists" })
            }
            const hashpassword = await hashedPassword(password)
            const userdata = new UserModel({
                name,
                email,
                password: hashpassword,
                phone
            })

            if (req.file) {
                const result = await cloudinary.uploader.upload(req.file.path, { folder: "user" });
                userdata.image = {
                    url: result.secure_url,
                    public_id: result.public_id,
                    filePath: req.file.path
                };
            }
            const data = await userdata.save();
            // return res.status(201).json({
            //     message: "User registered successfully",
            //     data: data
            // })
            res.redirect('/login')

        } catch (error) {
            console.log('error', error.message)
            return res.status(500).json({ message: "Internal server error" })
            // return res.status(500).json({ message: error })
        }
    }

    async addUser(req, res) {
        const { admintoken, managertoken, usertoken } = req.cookies;

        let role = null;
        if (admintoken) role = 'admin';
        else if (managertoken) role = 'manager'
        else if (usertoken) role = 'user';
        try {
            res.render('adduser', {
                title: 'Add User Page',
                role
            })

        } catch (error) {
            console.log(error);

        }
    }

    async addUserregister(req, res) {
        try {
            // console.log(req.body);
            const { name, email, password, phone } = req.body
            if (!name || !email || !password || !phone) {
                return res.status(400).json({ message: "All fields are required" })
            }
            const existingUser = await UserModel.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "User already exists" })
            }
            const hashpassword = await hashedPassword(password)
            const userdata = new UserModel({
                name,
                email,
                password: hashpassword,
                phone
            })

            if (req.file) {
                const result = await cloudinary.uploader.upload(req.file.path, { folder: "user" });

                userdata.image = {
                    url: result.secure_url,
                    public_id: result.public_id,
                    filePath: req.file.path
                };
            }
            const data = await userdata.save();
            // return res.status(201).json({
            //     message: "User registered successfully",
            //     data: data
            // })
            res.redirect('/list')

        } catch (error) {
            console.log('error', error.message)
            return res.status(500).json({ message: "Internal server error" })
            // return res.status(500).json({ message: error })
        }
    }


    async login(req, res) {
        try {
            res.clearCookie('accessToken')
            res.clearCookie('refreshToken')
            res.clearCookie('session')
            res.render('login', {
                title: 'Log In Page'
            })

        } catch (error) {
            console.log(error);

        }
    }

    async Login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const existingUser = await UserModel.findOne({ email });
            if (!existingUser) {
                return res.status(400).json({ message: "Email doesn't exist" });
            }

            const isMatch = await comparePassword(password, existingUser.password);
            if (!isMatch) {
                return res.status(400).json({ message: "Invalid credentials" });
            }

            const role = existingUser.isAdmin ? 'admin' : existingUser.is_verified ? 'manager' : 'user';

            const payload = {
                _id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                phone: existingUser.phone,
                role
            };

            // Generate access token (short-lived)
            const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30m' });
            // console.log(accessToken)

            // Generate refresh token (long-lived)
            const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

            // Save refresh token in DB (optional but recommended for revocation)
            // existingUser.refreshToken = refreshToken;
            await existingUser.save();

            // Set cookies
            // const cookieName = role === 'admin' ? 'admintoken' : role === 'manager' ? 'managertoken' : 'usertoken';

            // res.cookie(token, accessToken, {
            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                sameSite: 'Strict',
                secure: true,
                maxAge: 30 * 60 * 1000
            })

            // res.cookie(`${role}refreshToken`, refreshToken, {
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                sameSite: 'Strict',
                secure: true,
                maxAge: 7 * 24 * 60 * 60 * 1000
            })

            res.redirect('/dashboard');

        } catch (error) {
            console.error('Login error:', error.message);
            return res.status(500).json({ message: "Internal server error" });
        }
    }

    async userList(req, res) {
        const data = await UserModel.find()
        const { admintoken, usertoken } = req.cookies;

        let role = null;
        if (admintoken) role = 'admin';
        else if (usertoken) role = 'user';
        try {
            res.render('userList', {
                title: 'Home Page',
                data,
                role: req.user.role
            })

        } catch (error) {
            console.log(error);

        }
    }

    async deleteUser(req, res) {
        try {
            const id = req.params.id
            // console.log(id)
            const findUser = await UserModel.findOne({ _id: id })
            // console.log(findUser)
            if (findUser?.image?.length) {
                for (const img of findUser.image) {
                    // Delete from Cloudinary
                    if (img.public_id) {
                        await cloudinary.uploader.destroy(img.public_id);
                    }
                    fs.unlinkSync(img.filePath)
                }

            }
            const user = await UserModel.findByIdAndDelete(id)
            if (user) {
                res.redirect('/list')
            }

        } catch (error) {
            console.log(error);

        }
    }

    async dashboard(req, res) {
        try {
            res.render('dashboard', {
                title: 'Dashboard Page',
                role: req.user.role
            })
            // console.log(role)

        } catch (error) {
            console.log(error);

        }
    }

    async profile(req, res) {
        const email = req.user.email
        // console.log(email)
        const user = await UserModel.findOne({ email })
        // console.log(user)
        try {
            res.render('profile', {
                title: 'Profile Page',
                data: user,
                role: req.user.role
            })

        } catch (error) {
            console.log(error);

        }
    }


    async edit(req, res) {
        const email = req.user.email
        // console.log(email)
        const user = await UserModel.findOne({ email })
        // console.log(user)
        try {
            res.render('edit', {
                title: "profile page",
                data: user,
                role: req.user.role
            })
        } catch (error) {
            console.log(error);
        }
    }

    async editUser(req, res) {
        try {
            const id = req.body.ids
            // console.log(id)
            const { name, email, password, phone, cpassword } = req.body;
            if (!name || !email || !password || !phone) {
                console.log('all filed is required');

            }
            const existingUser = await UserModel.findOne({ _id: id });
            // console.log(existingUser)

            if (!password || !cpassword) {
                return res.json('Both fields are required.');
            }

            if (password !== cpassword) {
                return res.json({ message: "Password not matched" })
            }

            const hashpassword = bcryptjs.hashSync(password, bcryptjs.genSaltSync(10));
            const userdata = {
                name,
                email,
                password: hashpassword,
                phone
            }

            if (req.file) {
                if (existingUser?.image?.length) {
                    for (const img of existingUser.image) {
                        // Delete from Cloudinary
                        if (img.public_id) {
                            await cloudinary.uploader.destroy(img.public_id);
                        }
                        fs.unlinkSync(img.filePath)
                    }
                    const result = await cloudinary.uploader.upload(req.file.path, { folder: "user" });

                    userdata.image = {
                        url: result.secure_url,
                        public_id: result.public_id,
                        filePath: req.file.path
                    };
                }
            }
            else {
                userdata.image = existingUser.image
                console.log("no image changed")
            }

            // console.log(req.file)
            const data = await UserModel.findByIdAndUpdate(id, userdata);
            if (data) {
                // console.log('user updated successfully');
                res.redirect('/profile')
            }
        } catch (error) {
            console.log('error', error.message);

            return res.status(500).json({ message: "Internal server error" })

        }
    }

    async editAdmin(req, res) {
        const id = req.params.id
        // console.log(email)
        const user = await UserModel.findOne({ _id: id })
        // console.log(user)
        try {
            res.render('editAdmin', {
                title: "profile page",
                data: user,
                role: req.user.role
            })
        } catch (error) {
            console.log(error);
        }
    }

    async editUserAdmin(req, res) {
        try {
            const id = req.body.ids
            // console.log(id)
            const { name, email, password, phone, cpassword } = req.body;
            if (!name || !email || !password || !phone) {
                console.log('all filed is required');

            }
            const existingUser = await UserModel.findOne({ _id: id });
            // console.log(existingUser)

            if (!password || !cpassword) {
                return res.json('Both fields are required.');
            }

            if (password !== cpassword) {
                return res.json({ message: "Password not matched" })
            }

            const hashpassword = bcryptjs.hashSync(password, bcryptjs.genSaltSync(10));
            const userdata = {
                name,
                email,
                password: hashpassword,
                phone
            }

            if (req.file) {
                if (existingUser?.image?.length) {
                    for (const img of existingUser.image) {
                        // Delete from Cloudinary
                        if (img.public_id) {
                            await cloudinary.uploader.destroy(img.public_id);
                        }
                        fs.unlinkSync(img.filePath)
                    }
                    const result = await cloudinary.uploader.upload(req.file.path, { folder: "user" });

                    userdata.image = {
                        url: result.secure_url,
                        public_id: result.public_id,
                        filePath: req.file.path
                    };
                }
            }
            else {
                userdata.image = existingUser.image
                console.log("no image changed")
            }
            // console.log(req.file)
            const data = await UserModel.findByIdAndUpdate(id, userdata);
            if (data) {
                // console.log('user updated successfully');
                res.redirect('/list')
            }
        } catch (error) {
            console.log('error', error.message);

            return res.status(500).json({ message: "Internal server error" })

        }
    }

    async logout(req, res) {
        try {
            res.clearCookie('accessToken')
            res.clearCookie('refreshToken')
            res.clearCookie('session')
            res.redirect('/login')

        } catch (error) {
            console.log(error);

        }

    }

    async addBlog(req, res) {
        const { admintoken, managertoken, usertoken } = req.cookies;

        let role = null;
        if (admintoken) role = 'admin';
        else if (usertoken) role = 'user';
        const user = req.user
        // console.log(user)
        try {
            res.render('addBlog', {
                title: "Add Blog",
                role: user.role,
                user
            })
        } catch (error) {
            console.log(error)
        }
    }

    async addingBlog(req, res) {
        const user = req.user
        try {
            const { blogTitle, blogAuthor, blogDescription } = req.body
            if (!blogTitle || !blogAuthor || !blogDescription) {
                console.log("All fields required")
            }
            const blogData = new BlogModel({
                blogTitle,
                blogAuthor,
                blogAuthorId: user._id,
                blogDescription
            })
            if (req.file) {
                const result = await cloudinary.uploader.upload(req.file.path, { folder: "blog" });
                blogData.blogImage = {
                    url: result.secure_url,
                    public_id: result.public_id,
                    filePath: req.file.path
                };
            }
            const data = blogData.save()
            res.redirect('/myblogs')
        } catch (error) {
            console.log(error)
        }
    }

    async editBlog(req, res) {
        const id = req.params.id
        const blog = await BlogModel.findOne({ _id: id })
        const { admintoken, usertoken } = req.cookies;

        let role = null;
        if (admintoken) role = 'admin';
        else if (usertoken) role = 'user';
        const user = req.user
        // console.log(user)
        try {
            res.render('editBlog', {
                title: "Add Blog",
                role,
                user,
                blog
            })
        } catch (error) {
            console.log(error)
        }
    }

    async updateBlog(req, res) {
        try {
            const user = req.user
            const { blogId, blogTitle, blogAuthor, blogDescription } = req.body
            // console.log(blogId)
            const thisblog = await BlogModel.findOne({ _id: blogId }) 
            // console.log(thisblog)
            if (!blogTitle || !blogAuthor || !blogDescription) {
                console.log("All fields required")
            }
            const blogData = {
                blogTitle,
                blogAuthor,
                blogAuthorId: user._id,
                blogDescription
            }
             if (req.file) {
                if (thisblog?.blogImage?.length) {
                    for (const img of thisblog.blogImage) {
                        // Delete from Cloudinary
                        if (img.public_id) {
                            await cloudinary.uploader.destroy(img.public_id);
                        }
                        fs.unlinkSync(img.filePath)
                    }
                    const result = await cloudinary.uploader.upload(req.file.path, { folder: "blog" });

                    blogData.blogImage = {
                        url: result.secure_url,
                        public_id: result.public_id,
                        filePath: req.file.path
                    };
                }
            }
            else {
                blogData.blogImage = thisblog.blogImage
                // console.log("no image changed")
            }
            // console.log(thisblog)
            // console.log(blogData)
            const data = await BlogModel.findByIdAndUpdate(blogId, blogData)
            if(data) {
                res.redirect('/myblogs')
            }
        } catch (error) {
            console.log(error)
        }
    }

    async blog(req, res) {
        try {
            const blog = await BlogModel.find({ isDeleted: false })
            // console.log(blog)
            res.render('blog', {
                title: "Blog",
                blog
            })
        } catch (error) {
            console.log(error)
        }
    }

    async myBlogs(req, res) {
        const { admintoken, usertoken } = req.cookies;
        let role = null;
        if (admintoken) role = 'admin';
        else if (usertoken) role = 'user';
        const user = req.user
        try {
            const blog = await BlogModel.find({ blogAuthorId: user._id, isDeleted: false })
            // console.log(blog)
            res.render('myblogs', {
                title: "Blog",
                blog,
                role: req.user.role
            })
        } catch (error) {
            console.log(error)
        }
    }

    async deleteUserBlog(req, res) {
        try {
            const id = req.params.id
            const findBlog = await BlogModel.findOne({ _id: id })
            const blog = await BlogModel.findByIdAndUpdate(id, { isDeleted: true })
            if (blog) {
                res.redirect('/myblogs')
            }
        } catch (error) {
            console.log(error)
        }
    }

    async deleteBlog(req, res) {
        try {
            const id = req.params.id
            const findBlog = await BlogModel.findOne({ _id: id })
            if (findBlog?.blogImage?.length) {
                for (const img of findBlog.blogImage) {
                    if (img.public_id) {
                        await cloudinary.uploader.destroy(img.public_id);
                    }
                    fs.unlinkSync(img.filePath)
                }
            }
            const blog = await BlogModel.findByIdAndDelete(id)
            if (blog) {
                res.redirect('/allblog')
            }
        } catch (error) {
            console.log(error)
        }
    }

    
    async allBlog(req, res) {
        const { admintoken, usertoken } = req.cookies;
        let role = null;
        if (admintoken) role = 'admin';
        else if (usertoken) role = 'user';
        const user = req.user
        try {
            const blog = await BlogModel.find()
            // console.log(blog)
            res.render('allblog', {
                title: "All Blog",
                blog,
                role: user.role
            })
        } catch (error) {
            console.log(error)
        }
    }


}

module.exports = new AdminController()