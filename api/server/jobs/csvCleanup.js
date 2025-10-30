import fs from "fs";
import path from "path";

const folderPath = path.join(process.cwd(), "uploads", "csv");

// Function to delete files older than 1 day
const deleteOldFiles = () => {
	const now = Date.now();
	const oneDay = 24 * 60 * 60 * 1000;

	fs.readdir(folderPath, (err, files) => {
		if (err) {
			console.error("Error reading directory:", err);
			return;
		}

		files.forEach((file) => {
			const filePath = path.join(folderPath, file);
			fs.stat(filePath, (err, stats) => {
				if (err) {
					console.error("Error getting file stats:", err);
					return;
				}

				if (now - stats.mtimeMs > oneDay) {
					fs.unlink(filePath, (err) => {
						if (err) {
							console.error("Error deleting file:", err);
						} else {
							console.log(`Deleted old file: ${file}`);
						}
					});
				}
			});
		});
	});
};

export default deleteOldFiles;
