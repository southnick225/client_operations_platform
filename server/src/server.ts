import expressApp from './app.js';

const PORT = process.env.PORT || 3000;

expressApp.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
