const express = require('express');
const { User,Blogs } = require("./db.js");
const jwt = require("jsonwebtoken");
const zod = require('zod') ;

const BlogRouter = express.Router();

BlogRouter.post('/create',async (req,res)=>{
    try {
        const data = req.body;
        const id = req.id;
        const role = "AUTHOR";
        const user = await User.findById(id) ;
        user.role = role;
        await user.save();
        const blog = await Blogs.create({
            content: data.content,
            authors: [user._id] ,
        })
    
        return res.json({
            message: "Blog created successfully",
            blog: blog
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
})

BlogRouter.post('/edit/:blogId',async (req,res)=>{
    try {
        const data = req.body;
        const userId = req.id;
        const blogId = req.params.blogId;
        const blog = await Blogs.findById(blogId).populate({ path: 'authors', select: '-password' });
        const blogAuthors = blog.authors;
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        const authorizedAuthor = blogAuthors.find(author => 
            author._id.toString() === userId && author.role !== "USER"
        );
        
        if (authorizedAuthor) {
            blog.content = data.content;
            await blog.save();
            return res.json({ message: "Blog updated successfully" });
        }

        return res.status(403).json({ message: "You are not authorized to edit this blog" });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
})

BlogRouter.get('/view/:blogId',async (req,res)=>{
    try {
        const blogId = req.params.blogId;
        const blog = await Blogs.findById(blogId).populate({ path: 'authors', select: '-password' });
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }
        return res.json(blog);
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
})

BlogRouter.get('/get-all',async (req,res)=>{
    try {
        const blogs = await Blogs.find().populate({ path: 'authors', select: '-password' });
        return res.json(blogs);
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
}) 


BlogRouter.post('/assign-moderator/:blogId', async (req, res) => {
    try {
        const { username } = req.body;
        const userId = req.id;
        const blogId = req.params.blogId;

        // Find the blog and populate authors
        const blog = await Blogs.findById(blogId).populate({ path: 'authors', select: '-password' });
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        // Check if the current user is the main author (first author in the array)
        const mainAuthor = blog.authors[0];
        if (!mainAuthor || mainAuthor._id.toString() !== userId) {
            return res.status(403).json({ message: "Only the main author can assign moderators" });
        }

        // Find the user to be assigned as moderator
        const userToAssign = await User.findOne({ username });
        if (!userToAssign) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is already in authors array
        const isAlreadyAuthor = blog.authors.some(author => author._id.toString() === userToAssign._id.toString());
        if (isAlreadyAuthor) {
            return res.status(400).json({ message: "User is already associated with this blog" });
        }

        // Set user role to MOD and add to blog authors
        userToAssign.role = "MOD";
        await userToAssign.save();

        blog.authors.push(userToAssign._id);
        await blog.save();

        return res.json({ message: "Moderator assigned successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

BlogRouter.post('/remove-moderator/:blogId', async (req, res) => {
    try {
        const { username } = req.body;
        const userId = req.id;
        const blogId = req.params.blogId;

        // Find the blog and populate authors
        const blog = await Blogs.findById(blogId).populate({ path: 'authors', select: '-password' });
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        // Check if the current user is the main author (first author in the array)
        const mainAuthor = blog.authors[0];
        if (!mainAuthor || mainAuthor._id.toString() !== userId) {
            return res.status(403).json({ message: "Only the main author can remove moderators" });
        }

        // Find the user to be removed
        const userToRemove = await User.findOne({ username });
        if (!userToRemove) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove user from blog authors (except the main author)
        const authorIndex = blog.authors.findIndex((author, index) => 
            index > 0 && author._id.toString() === userToRemove._id.toString()
        );

        if (authorIndex === -1) {
            return res.status(400).json({ message: "User is not a moderator of this blog" });
        }

        blog.authors.splice(authorIndex, 1);
        await blog.save();

        // Reset user role to USER if they are not moderator of any other blog
        const otherBlogs = await Blogs.find({ authors: userToRemove._id, _id: { $ne: blogId } });
        if (otherBlogs.length === 0) {
            userToRemove.role = "USER";
            await userToRemove.save();
        }

        return res.json({ message: "Moderator removed successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

BlogRouter.get('/moderators/:blogId', async (req, res) => {
    try {
        const userId = req.id;
        const blogId = req.params.blogId;

        const blog = await Blogs.findById(blogId).populate({ path: 'authors', select: '-password' });
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        // Check if the current user is the main author
        const mainAuthor = blog.authors[0];
        if (!mainAuthor || mainAuthor._id.toString() !== userId) {
            return res.status(403).json({ message: "Only the main author can view moderators" });
        }

        // Return all authors except the main author (index 0)
        const moderators = blog.authors.slice(1);
        return res.json({ moderators });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
});


module.exports = BlogRouter;