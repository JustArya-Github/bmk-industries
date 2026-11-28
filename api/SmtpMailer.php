<?php
/**
 * api/SmtpMailer.php
 * A lightweight SMTP client for PHP that supports TLS/SSL and Auth.
 * Use this when PHPMailer is not available.
 */

class SmtpMailer {
    private $host;
    private $port;
    private $user;
    private $pass;
    private $debug = [];

    public function __construct($host, $port, $user, $pass) {
        $this->host = $host;
        $this->port = $port;
        $this->user = $user;
        $this->pass = $pass;
    }

    public function send($to, $subject, $body, $fromName) {
        return $this->sendMail($to, $subject, $body, $fromName, 'LOGIN');
    }

    public function sendWithOAuth2($to, $subject, $body, $fromName, $accessToken) {
        return $this->sendMail($to, $subject, $body, $fromName, 'XOAUTH2', $accessToken);
    }

    private function sendMail($to, $subject, $body, $fromName, $authType, $accessToken = '') {
        $header = "To: $to\r\n";
        $header .= "From: $fromName <{$this->user}>\r\n";
        $header .= "Subject: $subject\r\n";
        $header .= "MIME-Version: 1.0\r\n";
        $header .= "Content-Type: text/html; charset=UTF-8\r\n";
        $header .= "Content-Transfer-Encoding: 8bit\r\n\r\n";

        $message = $header . $body . "\r\n.\r\n";

        try {
            $remote = ($this->port == 465) ? "ssl://{$this->host}" : $this->host;
            $socket = fsockopen($remote, $this->port, $errno, $errstr, 15);
            if (!$socket) throw new Exception("Could not connect: $errstr ($errno)");

            $this->getResponse($socket, "220");

            fwrite($socket, "EHLO " . $_SERVER['SERVER_NAME'] . "\r\n");
            $this->getResponse($socket, "250");

            if ($this->port == 587) {
                fwrite($socket, "STARTTLS\r\n");
                $this->getResponse($socket, "220");

                if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    throw new Exception("STARTTLS failed");
                }

                fwrite($socket, "EHLO " . $_SERVER['SERVER_NAME'] . "\r\n");
                $this->getResponse($socket, "250");
            }


            if ($authType === 'XOAUTH2') {
                $authStr = "user={$this->user}\1auth=Bearer {$accessToken}\1\1";
                fwrite($socket, "AUTH XOAUTH2 " . base64_encode($authStr) . "\r\n");
                $this->getResponse($socket, "235");
            } else {
                fwrite($socket, "AUTH LOGIN\r\n");
                $this->getResponse($socket, "334");

                fwrite($socket, base64_encode($this->user) . "\r\n");
                $this->getResponse($socket, "334");

                fwrite($socket, base64_encode($this->pass) . "\r\n");
                $this->getResponse($socket, "235");
            }

            fwrite($socket, "MAIL FROM: <{$this->user}>\r\n");
            $this->getResponse($socket, "250");

            fwrite($socket, "RCPT TO: <$to>\r\n");
            $this->getResponse($socket, "250");


            fwrite($socket, "DATA\r\n");
            $this->getResponse($socket, "354");

            fwrite($socket, $message);
            $this->getResponse($socket, "250");

            fwrite($socket, "QUIT\r\n");
            fclose($socket);

            return true;
        } catch (Exception $e) {
            $this->debug[] = $e->getMessage();
            if (isset($socket) && is_resource($socket)) fclose($socket);
            return false;
        }
    }

    private function getResponse($socket, $expected) {
        $res = "";
        while ($line = fgets($socket, 512)) {
            $res .= $line;
            if (substr($line, 3, 1) == " ") break;
        }
        $this->debug[] = $res;
        if (substr($res, 0, 3) !== $expected) {
            throw new Exception("Unexpected response: $res");
        }
    }

    public function getDebug() {
        return $this->debug;
    }
}
