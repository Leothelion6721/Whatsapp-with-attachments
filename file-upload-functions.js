// ==================== FILE UPLOAD FUNCTIONS ====================

function handleFileSelect(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (!currentChatId) {
        alert('Please select a chat first');
        event.target.value = '';
        return;
    }

    // Process each file
    Array.from(files).forEach(file => {
        if (file.size > MAX_FILE_SIZE) {
            alert(`File "${file.name}" is too large! Maximum size is 50MB.`);
            return;
        }

        uploadFile(file);
    });

    // Reset input
    event.target.value = '';
}

function uploadFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const fileData = {
            name: file.name,
            size: file.size,
            type: file.type,
            data: e.target.result, // Base64 data
            timestamp: Date.now()
        };

        // Send file as message
        sendFileMessage(fileData);
    };

    reader.onerror = function() {
        alert(`Failed to read file: ${file.name}`);
    };

    // Read file as data URL (base64)
    reader.readAsDataURL(file);
}

function sendFileMessage(fileData) {
    if (!currentChatId) return;

    const message = {
        text: '', // Empty text for file messages
        sent: true,
        time: formatTime(fileData.timestamp),
        file: {
            name: fileData.name,
            size: fileData.size,
            type: fileData.type,
            data: fileData.data
        }
    };

    // Add to conversation
    const chat = chats.get(currentChatId);
    if (!chat.messages) chat.messages = [];
    chat.messages.push(message);

    // Display the message
    displayMessage(message);

    // Update chat preview
    chat.lastMessage = {
        text: `📎 ${fileData.name}`,
        time: fileData.timestamp
    };

    // Send to server
    socket.emit('send-message', {
        chatId: currentChatId,
        text: `📎 ${fileData.name}`,
        file: {
            name: fileData.name,
            size: fileData.size,
            type: fileData.type,
            data: fileData.data
        }
    });

    renderChatList();
}

function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return 'image';
    if (fileType.startsWith('video/')) return 'video';
    if (fileType.startsWith('audio/')) return 'audio';
    if (fileType.includes('pdf') || fileType.includes('document') || fileType.includes('word') || fileType.includes('excel')) {
        return 'document';
    }
    return 'other';
}

function getFileExtension(filename) {
    const parts = filename.split('.');
    if (parts.length > 1) {
        return parts[parts.length - 1].toUpperCase();
    }
    return '?';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function downloadFile(fileData, fileName) {
    const link = document.createElement('a');
    link.href = fileData;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function openEmojiPicker() {
    // Simple emoji picker - you can enhance this
    const emojis = ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🥳', '😎', '🤩', '👍', '👎', '👌', '✌️', '🤞', '🤟', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝'];
    const emoji = prompt('Choose an emoji number (0-' + (emojis.length - 1) + '):\n\n' + emojis.map((e, i) => `${i}: ${e}`).join(' '));
    
    if (emoji !== null && !isNaN(emoji) && emoji >= 0 && emoji < emojis.length) {
        const input = document.getElementById('messageInput');
        if (input) {
            input.value += emojis[parseInt(emoji)];
            input.focus();
        }
    }
}

// ==========================================================================
