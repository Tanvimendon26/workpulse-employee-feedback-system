<?php
/**
 * Password Migration Script
 * 
 * This script hashes any plain-text passwords in the database.
 * Run this once after updating to the hashed password system.
 * 
 * Usage: Open this file in your browser or run via CLI
 * Then delete this file after migration is complete.
 */

require __DIR__ . '/db.php';

// Security: Require a confirmation GET parameter to prevent accidental runs
$confirm = isset($_GET['confirm']) ? $_GET['confirm'] : '';
if ($confirm !== 'yes') {
    echo <<<HTML
    <html>
    <head>
        <title>Password Migration</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { background: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #333; }
            .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 4px; margin: 20px 0; color: #856404; }
            .info { background: #d1ecf1; border: 1px solid #0c5460; padding: 15px; border-radius: 4px; margin: 20px 0; color: #0c5460; }
            .button { background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 20px; }
            .button:hover { background: #218838; }
            .button.cancel { background: #6c757d; margin-left: 10px; }
            .button.cancel:hover { background: #5a6268; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🔐 Password Migration Tool</h1>
            
            <div class="warning">
                <strong>⚠️ Warning:</strong> This script will hash all plain-text passwords in the database.
            </div>
            
            <div class="info">
                <strong>ℹ️ Info:</strong> This is a one-time operation. After running, all passwords will be securely hashed using bcrypt.
            </div>
            
            <p><strong>What this does:</strong></p>
            <ul>
                <li>Fetches all users from the database</li>
                <li>Checks if password is already hashed (starts with $2)</li>
                <li>If not hashed, hashes it using bcrypt (PASSWORD_BCRYPT)</li>
                <li>Updates the database with hashed password</li>
                <li>Reports how many passwords were migrated</li>
            </ul>
            
            <p style="margin-top: 30px;">
                <a href="?confirm=yes" class="button">✓ Run Migration</a>
                <a href="../index.html" class="button cancel">✕ Cancel</a>
            </p>
            
            <p style="font-size: 12px; color: #666; margin-top: 30px;">
                After migration completes, please delete this file (migrate_passwords.php) for security.
            </p>
        </div>
    </body>
    </html>
    HTML;
    exit;
}

// Confirmed - proceed with migration
try {
    echo "<h1>🔐 Password Migration in Progress...</h1>";
    echo "<pre style='background: #f5f5f5; padding: 20px; border-radius: 4px;'>";
    
    // Fetch all users
    $stmt = $pdo->prepare('SELECT id, username, password FROM users');
    $stmt->execute();
    $users = $stmt->fetchAll();
    
    echo "Found " . count($users) . " users in database.\n\n";
    
    $migrated = 0;
    $alreadyHashed = 0;
    
    foreach ($users as $user) {
        $userId = $user['id'];
        $username = $user['username'];
        $password = $user['password'];
        
        // Check if already hashed (bcrypt hashes start with $2)
        if (strpos($password, '$2') === 0) {
            echo "✓ $username - Already hashed\n";
            $alreadyHashed++;
        } else {
            // Hash the plain-text password
            $hashed = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
            
            // Update database
            $updateStmt = $pdo->prepare('UPDATE users SET password = ? WHERE id = ?');
            $updateStmt->execute([$hashed, $userId]);
            
            echo "✓ $username - Password hashed\n";
            $migrated++;
        }
    }
    
    echo "\n" . str_repeat("=", 50) . "\n";
    echo "Migration Complete!\n";
    echo "  Newly hashed: $migrated\n";
    echo "  Already hashed: $alreadyHashed\n";
    echo "  Total users: " . count($users) . "\n";
    echo str_repeat("=", 50) . "\n";
    
    echo "\n✓ All passwords are now securely hashed.\n";
    echo "\n⚠️  Next steps:\n";
    echo "  1. Delete this file (migrate_passwords.php) for security\n";
    echo "  2. Test login with your credentials\n";
    echo "  3. Verify new signups work correctly\n";
    
    echo "\n<a href='../index.html' style='color: #28a745;'>← Back to Login</a>\n";
    
    echo "</pre>";
} catch (Exception $e) {
    http_response_code(500);
    echo "<h1>❌ Migration Failed</h1>";
    echo "<p style='color: #dc3545;'><strong>Error:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<p><a href='?'>← Try Again</a></p>";
}
?>
