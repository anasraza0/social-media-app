// Facebook Clone Application - ES5 Version with localStorage
(function() {
    'use strict';

    // DOM Elements
    var authModal = document.getElementById('authModal');
    var app = document.getElementById('app');
    var loginForm = document.getElementById('loginForm');
    var signupForm = document.getElementById('signupForm');
    var tabButtons = document.querySelectorAll('.tab-btn');
    var postsContainer = document.getElementById('postsContainer');
    var contactsList = document.getElementById('contactsList');
    var friendRequestsList = document.getElementById('friendRequestsList');
    var postTrigger = document.getElementById('postTrigger');
    var postModal = document.getElementById('postModal');
    var commentModal = document.getElementById('commentModal');
    var closeModal = document.getElementById('closeModal');
    var closeCommentModal = document.getElementById('closeCommentModal');
    var submitPost = document.getElementById('submitPost');
    var submitComment = document.getElementById('submitComment');
    var postContent = document.getElementById('postContent');
    var commentContent = document.getElementById('commentContent');
    var imageUrl = document.getElementById('imageUrl');
    var imagePreview = document.getElementById('imagePreview');
    var searchInput = document.getElementById('searchInput');
    var currentUserName = document.getElementById('currentUserName');
    var modalUserName = document.getElementById('modalUserName');
    var userProfilePic = document.getElementById('userProfilePic');
    var postUserPic = document.getElementById('postUserPic');
    var modalUserPic = document.getElementById('modalUserPic');
    var themeToggle = document.getElementById('themeToggle');
    var logoutBtn = document.getElementById('logoutBtn');

    // Application State
    var appState = {
        currentUser: null,
        users: [],
        posts: [],
        contacts: [
            { name: "Jane Smith", online: true },
            { name: "Mike Johnson", online: false },
            { name: "Sarah Williams", online: true },
            { name: "David Brown", online: true },
            { name: "Emily Davis", online: false }
        ],
        friendRequests: [
            { id: 1, name: "Alex Johnson", time: "26 min ago" },
            { id: 2, name: "Maria Garcia", time: "1 hour ago" },
            { id: 3, name: "Chris Wilson", time: "2 hours ago" }
        ],
        nextPostId: 1,
        theme: 'light',
        deletedPost: null,
        currentCommentPostId: null
    };

    // Initialize the application
    function init() {
        loadFromLocalStorage();
        setupEventListeners();
        checkAuthentication();
        applyTheme(appState.theme);
        updateThemeToggle();
    }

    // Load data from localStorage
    function loadFromLocalStorage() {
        var savedUsers = localStorage.getItem('facebookUsers');
        var savedPosts = localStorage.getItem('facebookPosts');
        var savedTheme = localStorage.getItem('facebookTheme');
        var currentUser = localStorage.getItem('facebookCurrentUser');

        if (savedUsers) {
            appState.users = JSON.parse(savedUsers);
        }

        if (savedPosts) {
            appState.posts = JSON.parse(savedPosts);
            // Find the highest post ID
            appState.nextPostId = appState.posts.reduce(function(maxId, post) {
                return Math.max(maxId, post.id);
            }, 0) + 1;
        }

        if (savedTheme) {
            appState.theme = savedTheme;
        }

        if (currentUser) {
            appState.currentUser = JSON.parse(currentUser);
        }
    }

    // Save data to localStorage
    function saveToLocalStorage() {
        localStorage.setItem('facebookUsers', JSON.stringify(appState.users));
        localStorage.setItem('facebookPosts', JSON.stringify(appState.posts));
        localStorage.setItem('facebookTheme', appState.theme);
        if (appState.currentUser) {
            localStorage.setItem('facebookCurrentUser', JSON.stringify(appState.currentUser));
        }
    }

    // Check if user is authenticated
    function checkAuthentication() {
        if (appState.currentUser) {
            showApp();
        } else {
            showAuthModal();
        }
    }

    // Show authentication modal
    function showAuthModal() {
        authModal.style.display = 'flex';
        app.classList.add('hidden');
    }

    // Show main application
    function showApp() {
        authModal.style.display = 'none';
        app.classList.remove('hidden');
        updateUserInterface();
        renderPosts();
        renderContacts();
        renderFriendRequests();
    }

    // Update user interface with current user data
    function updateUserInterface() {
        if (appState.currentUser) {
            var userName = appState.currentUser.firstName + ' ' + appState.currentUser.lastName;
            var userInitials = appState.currentUser.firstName.charAt(0) + appState.currentUser.lastName.charAt(0);
            
            currentUserName.textContent = userName;
            modalUserName.textContent = userName;
            
            // Set profile picture initials
            userProfilePic.textContent = userInitials;
            postUserPic.textContent = userInitials;
            modalUserPic.textContent = userInitials;
            
            // Update post trigger placeholder
            postTrigger.placeholder = "What's on your mind, " + appState.currentUser.firstName + "?";
        }
    }

    // Setup event listeners
    function setupEventListeners() {
        // Tab switching
        for (var i = 0; i < tabButtons.length; i++) {
            tabButtons[i].addEventListener('click', function(e) {
                var tab = this.getAttribute('data-tab');
                switchTab(tab);
            });
        }

        // Login form
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });

        // Signup form
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSignup();
        });

        // Post creation
        postTrigger.addEventListener('click', function() {
            postModal.style.display = 'flex';
            postContent.focus();
        });

        // Close modals
        closeModal.addEventListener('click', function() {
            postModal.style.display = 'none';
            resetPostForm();
        });

        closeCommentModal.addEventListener('click', function() {
            commentModal.style.display = 'none';
            commentContent.value = '';
        });

        // Submit post
        submitPost.addEventListener('click', function() {
            handleCreatePost();
        });

        // Submit comment
        submitComment.addEventListener('click', function() {
            handleAddComment();
        });

        // Image URL input
        imageUrl.addEventListener('input', function() {
            previewImage(this.value);
        });

        // Theme toggle
        themeToggle.addEventListener('change', function() {
            toggleTheme();
        });

        // Logout
        logoutBtn.addEventListener('click', function() {
            handleLogout();
        });

        // Search functionality
        searchInput.addEventListener('input', function() {
            var searchTerm = this.value.toLowerCase();
            if (searchTerm.length > 2) {
                filterPosts(searchTerm);
            } else {
                renderPosts();
            }
        });

        // Close modal when clicking outside
        window.addEventListener('click', function(event) {
            if (event.target === postModal) {
                postModal.style.display = 'none';
                resetPostForm();
            }
            if (event.target === commentModal) {
                commentModal.style.display = 'none';
                commentContent.value = '';
            }
            if (event.target === authModal) {
                // Don't close auth modal on outside click
            }
            
            // Close all dropdown menus when clicking outside
            var dropdowns = document.querySelectorAll('.post-dropdown.show');
            for (var i = 0; i < dropdowns.length; i++) {
                if (!dropdowns[i].parentNode.contains(event.target)) {
                    dropdowns[i].classList.remove('show');
                }
            }
        });
    }

    // Switch between login and signup tabs
    function switchTab(tab) {
        // Update tab buttons
        for (var i = 0; i < tabButtons.length; i++) {
            tabButtons[i].classList.remove('active');
        }
        event.target.classList.add('active');

        // Show appropriate form
        var forms = document.querySelectorAll('.auth-form');
        for (var j = 0; j < forms.length; j++) {
            forms[j].classList.remove('active');
        }
        document.getElementById(tab + 'Form').classList.add('active');
    }

    // Handle user login
    function handleLogin() {
        var email = document.getElementById('loginEmail').value.trim();
        var password = document.getElementById('loginPassword').value.trim();

        var user = findUserByEmail(email);
        
        if (user && user.password === password) {
            appState.currentUser = user;
            saveToLocalStorage();
            showApp();
            showNotification('Welcome back, ' + user.firstName + '!');
        } else {
            alert('Invalid email or password. Please try again.');
        }
    }

    // Handle user signup
    function handleSignup() {
        var firstName = document.getElementById('signupFirstName').value.trim();
        var lastName = document.getElementById('signupLastName').value.trim();
        var email = document.getElementById('signupEmail').value.trim();
        var password = document.getElementById('signupPassword').value.trim();
        var birthday = document.getElementById('signupBirthday').value;

        // Validate fields are not empty after trim
        if (!firstName || !lastName || !email || !password || !birthday) {
            alert('Please fill in all fields with valid information.');
            return;
        }

        if (findUserByEmail(email)) {
            alert('An account with this email already exists.');
            return;
        }

        var newUser = {
            id: Date.now(),
            firstName: firstName,
            lastName: lastName,
            email: email,
            password: password,
            birthday: birthday,
            joinedDate: new Date().toISOString()
        };

        appState.users.push(newUser);
        appState.currentUser = newUser;
        saveToLocalStorage();
        showApp();
        showNotification('Welcome to Our Assignment, ' + firstName + '!');
    }

    // Find user by email
    function findUserByEmail(email) {
        for (var i = 0; i < appState.users.length; i++) {
            if (appState.users[i].email === email) {
                return appState.users[i];
            }
        }
        return null;
    }

    // Handle post creation
    function handleCreatePost() {
        var content = postContent.value.trim();
        var imageUrlValue = imageUrl.value.trim();
        var privacySelect = document.getElementById('privacySelect');
        var privacy = privacySelect ? privacySelect.value : 'public';

        if (content || imageUrlValue) {
            var newPost = {
                id: appState.nextPostId++,
                userId: appState.currentUser.id,
                user: appState.currentUser.firstName + ' ' + appState.currentUser.lastName,
                time: "Just now",
                content: content,
                imageUrl: imageUrlValue,
                likes: 0,
                comments: [],
                shares: 0,
                userLiked: false,
                privacy: privacy
            };

            appState.posts.unshift(newPost);
            saveToLocalStorage();
            renderPosts();
            postModal.style.display = 'none';
            resetPostForm();
            showNotification('Post published successfully!');
        } else {
            alert('Please write something or add an image to post.');
        }
    }

    // Preview image from URL
    function previewImage(url) {
        var preview = imagePreview;
        preview.innerHTML = '';

        if (url) {
            var img = document.createElement('img');
            img.src = url;
            img.onload = function() {
                preview.appendChild(img);
            };
            img.onerror = function() {
                preview.innerHTML = '<p style="color: var(--text-secondary);">Invalid image URL</p>';
            };
        }
    }

    // Reset post form
    function resetPostForm() {
        postContent.value = '';
        imageUrl.value = '';
        imagePreview.innerHTML = '';
    }

    // Render all posts
    function renderPosts() {
        postsContainer.innerHTML = '';
        
        if (appState.posts.length === 0) {
            postsContainer.innerHTML = '<div class="no-posts" style="text-align: center; padding: 40px; color: var(--text-secondary);">No posts to show. Be the first to post!</div>';
            return;
        }

        for (var i = 0; i < appState.posts.length; i++) {
            var postElement = createPostElement(appState.posts[i]);
            postsContainer.appendChild(postElement);
        }
    }

    // Create a post element
    function createPostElement(post) {
        var postDiv = document.createElement('div');
        postDiv.className = 'post';
        postDiv.setAttribute('data-post-id', post.id);
        
        // Post header
        var postHeader = document.createElement('div');
        postHeader.className = 'post-header';
        
        var profilePic = document.createElement('div');
        profilePic.className = 'profile-pic';
        profilePic.textContent = post.user.split(' ').map(function(name) { return name[0]; }).join('');
        
        var postUserInfo = document.createElement('div');
        postUserInfo.className = 'post-user-info';
        
        var postUser = document.createElement('div');
        postUser.className = 'post-user';
        postUser.textContent = post.user;
        
        var postTime = document.createElement('div');
        postTime.className = 'post-time';
        postTime.textContent = post.time;
        
        postUserInfo.appendChild(postUser);
        postUserInfo.appendChild(postTime);
        
        // Post menu (three dots)
        var postMenu = document.createElement('div');
        postMenu.className = 'post-menu';
        
        var postMenuBtn = document.createElement('button');
        postMenuBtn.className = 'post-menu-btn';
        postMenuBtn.innerHTML = '⋯';
        postMenuBtn.setAttribute('aria-label', 'Post options');
        
        var postDropdown = document.createElement('div');
        postDropdown.className = 'post-dropdown';
        
        var deleteBtn = document.createElement('button');
        deleteBtn.className = 'post-dropdown-item delete';
        deleteBtn.textContent = 'Delete Post';
        deleteBtn.onclick = function(e) {
            e.stopPropagation();
            handleDeletePost(post.id);
        };
        
        postDropdown.appendChild(deleteBtn);
        postMenu.appendChild(postMenuBtn);
        postMenu.appendChild(postDropdown);
        
        postMenuBtn.onclick = function(e) {
            e.stopPropagation();
            // Close other dropdowns
            var allDropdowns = document.querySelectorAll('.post-dropdown');
            for (var j = 0; j < allDropdowns.length; j++) {
                if (allDropdowns[j] !== postDropdown) {
                    allDropdowns[j].classList.remove('show');
                }
            }
            postDropdown.classList.toggle('show');
        };
        
        postHeader.appendChild(profilePic);
        postHeader.appendChild(postUserInfo);
        postHeader.appendChild(postMenu);
        
        // Post content
        var postContentDiv = document.createElement('div');
        postContentDiv.className = 'post-content';
        postContentDiv.textContent = post.content;
        
        // Post image
        var postImage = document.createElement('img');
        postImage.className = 'post-image';
        postImage.style.display = 'none';
        
        if (post.imageUrl) {
            postImage.src = post.imageUrl;
            postImage.style.display = 'block';
            postImage.onerror = function() {
                this.style.display = 'none';
            };
        }
        
        // Post stats
        var postStats = document.createElement('div');
        postStats.className = 'post-stats';
        
        var likesSpan = document.createElement('span');
        likesSpan.className = 'post-likes';
        likesSpan.textContent = formatNumber(post.likes) + ' likes';
        
        var commentsSpan = document.createElement('span');
        commentsSpan.className = 'post-comments';
        commentsSpan.textContent = formatNumber(post.comments.length) + ' comments • ' + formatNumber(post.shares) + ' shares';
        
        postStats.appendChild(likesSpan);
        postStats.appendChild(commentsSpan);
        
        // Post engagement buttons
        var postEngagement = document.createElement('div');
        postEngagement.className = 'post-engagement';
        
        var likeBtn = createEngagementButton('Like', 'like', post.userLiked);
        likeBtn.onclick = function() {
            handleLikePost(post.id);
        };
        
        var commentBtn = createEngagementButton('Comment', 'comment', false);
        commentBtn.onclick = function() {
            openCommentModal(post.id);
        };
        
        var shareBtn = createEngagementButton('Share', 'share', false);
        shareBtn.onclick = function() {
            handleSharePost(post.id);
        };
        
        postEngagement.appendChild(likeBtn);
        postEngagement.appendChild(commentBtn);
        postEngagement.appendChild(shareBtn);
        
        // Comments section
        var commentsSection = document.createElement('div');
        commentsSection.className = 'comments-section';
        
        if (post.comments && post.comments.length > 0) {
            for (var k = 0; k < post.comments.length; k++) {
                var commentElement = createCommentElement(post.comments[k]);
                commentsSection.appendChild(commentElement);
            }
        }
        
        // Assemble post
        postDiv.appendChild(postHeader);
        postDiv.appendChild(postContentDiv);
        postDiv.appendChild(postImage);
        postDiv.appendChild(postStats);
        postDiv.appendChild(postEngagement);
        postDiv.appendChild(commentsSection);
        
        return postDiv;
    }

    // Create engagement button with icons
    function createEngagementButton(text, type, isActive) {
        var button = document.createElement('button');
        button.className = 'engagement-btn';
        if (isActive) {
            button.classList.add('liked');
        }
        
        var icon = document.createElement('span');
        icon.className = 'icon';
        
        // Set appropriate icon based on button type
        switch(type) {
            case 'like':
                icon.textContent = isActive ? '❤️' : '🤍';
                break;
            case 'comment':
                icon.textContent = '💬';
                break;
            case 'share':
                icon.textContent = '🔄';
                break;
        }
        
        var textSpan = document.createElement('span');
        textSpan.textContent = text;
        
        button.appendChild(icon);
        button.appendChild(textSpan);
        button.setAttribute('data-type', type);
        return button;
    }

    // Create comment element
    function createCommentElement(comment) {
        var commentDiv = document.createElement('div');
        commentDiv.className = 'comment';
        
        var commentUserPic = document.createElement('div');
        commentUserPic.className = 'comment-user-pic';
        commentUserPic.textContent = comment.user.split(' ').map(function(name) { return name[0]; }).join('');
        
        var commentContentDiv = document.createElement('div');
        commentContentDiv.className = 'comment-content';
        
        var commentUser = document.createElement('div');
        commentUser.className = 'comment-user';
        commentUser.textContent = comment.user;
        
        var commentText = document.createElement('div');
        commentText.className = 'comment-text';
        commentText.textContent = comment.text;
        
        var commentTime = document.createElement('div');
        commentTime.className = 'comment-time';
        commentTime.textContent = comment.time;
        
        commentContentDiv.appendChild(commentUser);
        commentContentDiv.appendChild(commentText);
        commentContentDiv.appendChild(commentTime);
        
        commentDiv.appendChild(commentUserPic);
        commentDiv.appendChild(commentContentDiv);
        
        return commentDiv;
    }

    // Open comment modal
    function openCommentModal(postId) {
        appState.currentCommentPostId = postId;
        commentModal.style.display = 'flex';
        commentContent.focus();
    }

    // Handle add comment
    function handleAddComment() {
        var commentText = commentContent.value.trim();
        var postId = appState.currentCommentPostId;
        
        if (!commentText) {
            alert('Please write a comment.');
            return;
        }
        
        var post = findPostById(postId);
        if (post) {
            var newComment = {
                id: Date.now(),
                user: appState.currentUser.firstName + ' ' + appState.currentUser.lastName,
                text: commentText,
                time: getRelativeTime()
            };
            
            post.comments.push(newComment);
            saveToLocalStorage();
            renderPosts();
            commentModal.style.display = 'none';
            commentContent.value = '';
            showNotification('Comment added!');
        }
    }

    // Get relative time (e.g., "26 min ago", "1 hour ago")
    function getRelativeTime() {
        var times = [
            "Just now",
            "1 min ago",
            "5 min ago",
            "10 min ago",
            "26 min ago",
            "1 hour ago",
            "2 hours ago",
            "3 hours ago"
        ];
        return times[Math.floor(Math.random() * times.length)];
    }

    // Handle like post
    function handleLikePost(postId) {
        for (var i = 0; i < appState.posts.length; i++) {
            if (appState.posts[i].id === postId) {
                var post = appState.posts[i];
                if (post.userLiked) {
                    post.likes--;
                    post.userLiked = false;
                } else {
                    post.likes++;
                    post.userLiked = true;
                }
                break;
            }
        }
        saveToLocalStorage();
        renderPosts();
    }

    // Handle delete post
    function handleDeletePost(postId) {
        if (confirm('Are you sure you want to delete this post?')) {
            for (var i = 0; i < appState.posts.length; i++) {
                if (appState.posts[i].id === postId) {
                    // Check if the current user owns this post
                    if (appState.posts[i].userId === appState.currentUser.id) {
                        // Store the deleted post for potential undo
                        appState.deletedPost = {
                            post: appState.posts[i],
                            index: i
                        };
                        
                        appState.posts.splice(i, 1);
                        saveToLocalStorage();
                        renderPosts();
                        
                        showUndoNotification();
                        return;
                    } else {
                        showNotification('You can only delete your own posts.');
                        return;
                    }
                }
            }
        }
    }

    function handleUndoDelete() {
        if (appState.deletedPost) {
            appState.posts.splice(appState.deletedPost.index, 0, appState.deletedPost.post);
            saveToLocalStorage();
            renderPosts();
            appState.deletedPost = null;
            showNotification('Post restored successfully!');
        }
    }

    function handleSharePost(postId) {
        var post = findPostById(postId);
        if (post) {
            post.shares++;
            saveToLocalStorage();
            renderPosts();
            showNotification('Post shared!');
        }
    }

    function findPostById(postId) {
        for (var i = 0; i < appState.posts.length; i++) {
            if (appState.posts[i].id === postId) {
                return appState.posts[i];
            }
        }
        return null;
    }

    function renderContacts() {
        contactsList.innerHTML = '';
        
        for (var i = 0; i < appState.contacts.length; i++) {
            var contactElement = createContactElement(appState.contacts[i]);
            contactsList.appendChild(contactElement);
        }
    }

    function createContactElement(contact) {
        var contactDiv = document.createElement('div');
        contactDiv.className = 'contact';
        
        var contactPic = document.createElement('div');
        contactPic.className = 'contact-pic';
        if (contact.online) {
            contactPic.style.background = 'linear-gradient(45deg, var(--secondary-color), var(--primary-color))';
        }
        contactPic.textContent = contact.name.split(' ').map(function(name) { return name[0]; }).join('');
        
        var contactName = document.createElement('div');
        contactName.className = 'contact-name';
        contactName.textContent = contact.name;
        
        contactDiv.appendChild(contactPic);
        contactDiv.appendChild(contactName);
        
        return contactDiv;
    }

    function renderFriendRequests() {
        friendRequestsList.innerHTML = '';
        
        if (appState.friendRequests.length === 0) {
            friendRequestsList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 14px;">No friend requests</div>';
            return;
        }
        
        for (var i = 0; i < appState.friendRequests.length; i++) {
            var requestElement = createFriendRequestElement(appState.friendRequests[i]);
            friendRequestsList.appendChild(requestElement);
        }
    }

    function createFriendRequestElement(request) {
        var requestDiv = document.createElement('div');
        requestDiv.className = 'friend-request';
        requestDiv.setAttribute('data-request-id', request.id);
        
        var requestInfo = document.createElement('div');
        requestInfo.className = 'friend-request-info';
        
        var requestPic = document.createElement('div');
        requestPic.className = 'friend-request-pic';
        requestPic.textContent = request.name.split(' ').map(function(name) { return name[0]; }).join('');
        
        var requestName = document.createElement('div');
        requestName.className = 'friend-request-name';
        requestName.textContent = request.name + ' • ' + request.time;
        
        requestInfo.appendChild(requestPic);
        requestInfo.appendChild(requestName);
        
        var requestActions = document.createElement('div');
        requestActions.className = 'friend-request-actions';
        
        var acceptBtn = document.createElement('button');
        acceptBtn.className = 'accept-btn';
        acceptBtn.textContent = 'Accept';
        acceptBtn.onclick = function() {
            handleAcceptRequest(request.id);
        };
        
        var declineBtn = document.createElement('button');
        declineBtn.className = 'decline-btn';
        declineBtn.textContent = 'Decline';
        declineBtn.onclick = function() {
            handleDeclineRequest(request.id);
        };
        
        requestActions.appendChild(acceptBtn);
        requestActions.appendChild(declineBtn);
        
        requestDiv.appendChild(requestInfo);
        requestDiv.appendChild(requestActions);
        
        return requestDiv;
    }

    function handleAcceptRequest(requestId) {
        for (var i = 0; i < appState.friendRequests.length; i++) {
            if (appState.friendRequests[i].id === requestId) {
                var request = appState.friendRequests[i];
                appState.friendRequests.splice(i, 1);
                renderFriendRequests();
                showNotification('Friend request accepted from ' + request.name + '!');
                return;
            }
        }
    }

    function handleDeclineRequest(requestId) {
        for (var i = 0; i < appState.friendRequests.length; i++) {
            if (appState.friendRequests[i].id === requestId) {
                var request = appState.friendRequests[i];
                appState.friendRequests.splice(i, 1);
                renderFriendRequests();
                showNotification('Friend request declined from ' + request.name + '!');
                return;
            }
        }
    }

    function filterPosts(searchTerm) {
        var filteredPosts = [];
        
        for (var i = 0; i < appState.posts.length; i++) {
            var post = appState.posts[i];
            if (post.user.toLowerCase().includes(searchTerm) || 
                post.content.toLowerCase().includes(searchTerm)) {
                filteredPosts.push(post);
            }
        }
        
        renderFilteredPosts(filteredPosts);
    }

    function renderFilteredPosts(filteredPosts) {
        postsContainer.innerHTML = '';
        
        if (filteredPosts.length === 0) {
            postsContainer.innerHTML = '<div class="no-posts" style="text-align: center; padding: 40px; color: var(--text-secondary);">No posts found matching your search.</div>';
            return;
        }

        for (var i = 0; i < filteredPosts.length; i++) {
            var postElement = createPostElement(filteredPosts[i]);
            postsContainer.appendChild(postElement);
        }
    }

    function toggleTheme() {
        var newTheme = appState.theme === 'light' ? 'dark' : 'light';
        appState.theme = newTheme;
        applyTheme(newTheme);
        saveToLocalStorage();
        updateThemeToggle();
    }

    function applyTheme(theme) {
        document.body.className = theme + '-theme';
    }

    function updateThemeToggle() {
        themeToggle.checked = appState.theme === 'dark';
    }

    function handleLogout() {
        appState.currentUser = null;
        localStorage.removeItem('facebookCurrentUser');
        showAuthModal();
        showNotification('Logged out successfully!');
    }

    function formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    function showNotification(message) {
        var notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(function() {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    function showUndoNotification() {
        var notification = document.createElement('div');
        notification.className = 'notification undo';
        notification.textContent = 'Post deleted.';
        
        var undoBtn = document.createElement('button');
        undoBtn.className = 'undo-btn';
        undoBtn.textContent = 'Undo';
        undoBtn.onclick = function() {
            handleUndoDelete();
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        };
        
        notification.appendChild(undoBtn);
        document.body.appendChild(notification);
        
        setTimeout(function() {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
                appState.deletedPost = null;
            }
        }, 5000);
    }

    document.addEventListener('DOMContentLoaded', init);

})();