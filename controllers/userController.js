import User from "../modal/userModel.js";
import generateToken from "../utils/generateToken.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import Image from "../modal/imageModal.js";


// @desc Register a new user
// @route POST /api/users/register
export const registerUser = async (req, res) => {
    console.log(req.body);
  const { name, email, password, profilePic } = req.body;
  
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({ name, email, password, profilePic });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: "Invalid user data" });
  }
};

// @desc Authenticate user & get token
// @route POST /api/users/login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
};

export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

export const uploadImage = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    if (!title) return res.status(400).json({ message: "Title is required" });

    const streamUpload = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "mern_uploads" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

    const result = await streamUpload();

    // Save image metadata to MongoDB
    const image = await Image.create({
      title,
      description,
      imageUrl: result.secure_url,
      publicId: result.public_id,
      User: req.user._id,
    });

    res.status(201).json({
      message: "Image uploaded successfully",
      image,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
};

export const getPosts = async (req, res) => {
  try{
    const posts = await Image.find().populate("User", "name email");
    if(posts){
      res.json({posts})
    }
  }
  catch(err){
    console.log(err);
    res.status(500).json({message : "error fetching posts ", error: err.message })
  }
};

// controllers/userController.js
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// controllers/postsController.js
export const getPostsByUser = async (req, res) => {
  try {
    const posts = await Image.find({ User: req.params.id });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


