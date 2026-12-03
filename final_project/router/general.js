const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (username && password) {
    if (!isValid(username)) {
      users.push({ username, password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    }
    return res.status(404).json({ message: "User already exists!" });
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Get all books (Promise + async/await)
public_users.get('/', async (req, res) => {
  try {
    const allBooks = await new Promise((resolve) => resolve(books));
    return res.send(JSON.stringify(allBooks, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book details based on ISBN (Promise callbacks)
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    books[isbn] ? resolve(books[isbn]) : reject("Book not found");
  })
    .then((book) => res.send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});

// Get book details based on author (async/await)
public_users.get('/author/:author', async (req, res) => {
  const author = req.params.author;
  const result = await new Promise((resolve) => {
    const matches = {};
    Object.keys(books).forEach((key) => {
      if (books[key].author === author) matches[key] = books[key];
    });
    resolve(matches);
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({ message: "No books found by this author" });
});

// Get book details based on title (async/await)
public_users.get('/title/:title', async (req, res) => {
  const title = req.params.title;
  const result = await new Promise((resolve) => {
    const matches = {};
    Object.keys(books).forEach((key) => {
      if (books[key].title === title) matches[key] = books[key];
    });
    resolve(matches);
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({ message: "No books found with this title" });
});

// Get book review
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: "Book not found" });
});

// ---------- Axios implementations (Tasks 10-13) ----------
const BASE_URL = 'http://localhost:5000';

// Task 10: Get all books using async/await with Axios
const getAllBooksAxios = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
  } catch (error) {
    console.error("Error fetching books:", error.message);
  }
};

// Task 11: Get book by ISBN using Promise callbacks with Axios
const getBookByISBNAxios = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => response.data)
    .catch((error) => console.error("Error fetching book by ISBN:", error.message));
};

// Task 12: Get books by author using async/await with Axios
const getBooksByAuthorAxios = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by author:", error.message);
  }
};

// Task 13: Get books by title using async/await with Axios
const getBooksByTitleAxios = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by title:", error.message);
  }
};

module.exports.general = public_users;
module.exports.getAllBooksAxios = getAllBooksAxios;
module.exports.getBookByISBNAxios = getBookByISBNAxios;
module.exports.getBooksByAuthorAxios = getBooksByAuthorAxios;
module.exports.getBooksByTitleAxios = getBooksByTitleAxios;
