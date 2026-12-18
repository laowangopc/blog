---
title: "Nginx安装与使用"
slug: "nginx"
date: "2020-03-05T10:38:34.878Z"
updated: "2026-12-18T02:32:44.555Z"
categories: ["云服务器 ECS"]
tags: []
---
## Nginx安装与使用

# 1.Nginx安装

我使用的环境是64位 Ubuntu 14.04。nginx依赖以下模块：

l  gzip模块需要 zlib 库

l  rewrite模块需要 pcre 库

l  ssl 功能需要openssl库

## 1.1.安装pcre

\1.         获取pcre编译安装包，在[http://www.pcre.org/](https://yq.aliyun.com/go/articleRenderRedirect?spm=a2c4e.11153940.0.0.4f52180erMy8Sk&url=http%3A%2F%2Fwww.pcre.org%2F)上可以获取当前最新的版本

\2.         解压缩pcre-xx.tar.gz包。

\3.         进入解压缩目录，执行./configure。

\4.         make & make install

## 1.2.安装openssl

\1.         获取openssl编译安装包，在[http://www.openssl.org/source/](https://yq.aliyun.com/go/articleRenderRedirect?spm=a2c4e.11153940.0.0.4f52180erMy8Sk&url=http%3A%2F%2Fwww.openssl.org%2Fsource%2F)上可以获取当前最新的版本。

\2.         解压缩openssl-xx.tar.gz包。

\3.         进入解压缩目录，执行./config。

\4.         make & make install

## 1.3.安装zlib

\1.         获取zlib编译安装包，在[http://www.zlib.net/](https://yq.aliyun.com/go/articleRenderRedirect?spm=a2c4e.11153940.0.0.4f52180erMy8Sk&url=http%3A%2F%2Fwww.zlib.net%2F)上可以获取当前最新的版本。

\2.         解压缩openssl-xx.tar.gz包。

\3.         进入解压缩目录，执行./configure。

\4.         make & make install

## 1.4.安装nginx

\1.         获取nginx，在http://nginx.org/en/download.html上可以获取当前最新的版本。

\2.         解压缩nginx-xx.tar.gz包。

\3.         进入解压缩目录，执行./configure

\4.         make & make install

若安装时找不到上述依赖模块，使用--with-openssl=<openssl_dir>、--with-pcre=<pcre_dir>、--with-zlib=<zlib_dir>指定依赖的模块目录。如已安装过，此处的路径为安装目录；若未安装，则此路径为编译安装包路径，nginx将执行模块的默认编译安装。

启动nginx之后，浏览器中输入[http://localhost](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Flocalhost%2F)可以验证是否安装启动成功。

[![clip_image002](http://images.cnitblog.com/blog/92071/201412/051025511086043.jpg)](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fimages.cnitblog.com%2Fblog%2F92071%2F201412%2F051025494514816.jpg)

# 2.Nginx配置

安装完成之后，配置目录conf下有以下配置文件，过滤掉了xx.default配置：

**除了nginx.conf****，其余配置文件，一般只需要使用默认提供即可**。

## 2.1.nginx.conf

nginx.conf是主配置文件，默认配置去掉注释之后的内容如下图所示：

l  worker_process表示工作进程的数量，一般设置为cpu的核数

l  worker_connections表示每个工作进程的最大连接数

l  server{}块定义了虚拟主机

n  listener监听端口

n  server_name监听域名

n  location{}是用来为匹配的 URI 进行配置，URI 即语法中的“/uri/”。location  / { }匹配任何查询，因为所有请求都以 / 开头。

u  root指定对应uri的资源查找路径，这里html为相对路径，完整路径为/opt/ opt/nginx-1.7.7/html/

u  index指定首页index文件的名称，可以配置多个，以空格分开。如有多个，按配置顺序查找。

[![clip_image004](http://images.cnitblog.com/blog/92071/201412/051025524364070.jpg)](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fimages.cnitblog.com%2Fblog%2F92071%2F201412%2F051025518118428.jpg)

从配置可以看出，nginx监听了80端口、域名为localhost、跟路径为html文件夹（我的安装路径为/opt/nginx-1.7.7，所以/opt/nginx-1.7.7/html）、默认index文件为index.html， index.htm、服务器错误重定向到50x.html页面。

可以看到/opt/nginx-1.7.7/html/有以下文件：

这也是上面在浏览器中输入[http://localhost](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Flocalhost%2F)，能够显示欢迎页面的原因。实际上访问的是/opt/nginx-1.7.7/html/index.html文件。

## 2.2.mime.types

**文件扩展名与文件类型映射表，nginx****根据映射关系，设置http****请求响应头的Content-Type****值**。当在映射表找不到时，使用nginx.conf中default-type指定的默认值。例如，默认配置中的指定的default-type为application/octet-stream。

    include       mime.types;

    default_type  application/octet-stream;

默认

下面截一段mime.types定义的文件扩展名与文件类型映射关系，完整的请自行查看：

[![clip_image005](http://images.cnitblog.com/blog/92071/201412/051025536864355.png)](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fimages.cnitblog.com%2Fblog%2F92071%2F201412%2F051025529831971.png)

## 2.3.fastcgi_params

nginx配置Fastcgi解析时会**调用****fastcgi_params****配置文件来传递服务器变量**，这样CGI中可以获取到这些变量的值。默认传递以下变量：

[![clip_image006](http://images.cnitblog.com/blog/92071/201412/051025557482226.png)](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fimages.cnitblog.com%2Fblog%2F92071%2F201412%2F051025550617368.png)

这些变量的作用从其命名可以看出。

 

## 2.4.fastcgi.conf

对比下fastcgi.conf与fastcgi_params文件，可以看出只有以下差异：

即fastcgi.conf只比fastcgi_params多了一行“fastcgi_param  SCRIPT_FILENAME    **$document_root**$fastcgi_script_name;”

原本只有fastcgi_params文件，fastcgi.conf是nginx 0.8.30 (released: 15th of December 2009)才引入的。主要为是解决以下问题（参考：[http://www.dwz.cn/x3GIJ](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fwww.dwz.cn%2Fx3GIJ)）：

原本Nginx只有fastcgi_params，后来发现很多人在定义SCRIPT_FILENAME时使用了硬编码的方式。例如，fastcgi_param SCRIPT_FILENAME **/var/www/foo**$fastcgi_script_name。于是为了规范用法便引入了fastcgi.conf。

不过这样的话就产生一个疑问：为什么一定要引入一个新的配置文件，而不是修改旧的配置文件？这是因为fastcgi_param指令是数组型的，和普通指令相同的是：内层替换外层；和普通指令不同的是：当在同级多次使用的时候，是新增而不是替换。换句话说，如果在同级定义两次SCRIPT_FILENAME，那么它们都会被发送到后端，这可能会导致一些潜在的问题，为了避免此类情况，便引入了一个新的配置文件。

因此不再建议大家使用以下方式（搜了一下，网上大量的文章，并且nginx.conf的默认配置也是使用这种方式）：

fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;

include fastcgi_params;

而使用最新的方式：

include fastcgi.conf;

 

## 2.5.uwsgi_params

与fastcgi_params一样，**传递哪些服务器变量**，只有前缀不一样，以**uwsgi_param**开始而非**fastcgi_param**。

## 2.6.scgi_params

与fastcgi_params一样，**传递哪些服务器变量**，只有前缀不一样，以**uwsgi_param**开始而非**fastcgi_param**。

## 2.7.koi-utf、koi-win、win-utf

这三个文件都是与编码转换映射文件，用于在输出内容到客户端时，将一种编码转换到另一种编码。

koi-win： charset_map  koi8-r < -- > windows-1251

koi-utf： charset_map  koi8-r < -- > utf-8

win-utf： charset_map  windows-1251 < -- > utf-8

koi8-r是[斯拉夫文字](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fzh.wikipedia.org%2Fwiki%2F%E6%96%AF%E6%8B%89%E5%A4%AB%E8%AF%AD%E6%97%8F)8位元编码，供[俄语](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fzh.wikipedia.org%2Fwiki%2F%E4%BF%84%E8%AF%AD)及保加利亚语使用。在[Unicode](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fzh.wikipedia.org%2Fwiki%2FUnicode)未流行之前，KOI8-R 是最为广泛使用的俄语编码，使用率甚至起[ISO/IEC 8859-5](https://yq.aliyun.com/go/articleRenderRedirect?url=http%3A%2F%2Fzh.wikipedia.org%2Fwiki%2FISO%2FIEC_8859-5)还高。这3个文件存在是因为作者是俄国人的原因。

-------------------

## Nginx 安装

系统平台：CentOS release 6.6 (Final) 64位。

### 一、安装编译工具及库文件

```
yum -y install make zlib zlib-devel gcc-c++ libtool  openssl openssl-devel
```

### 二、首先要安装 PCRE

PCRE 作用是让 Ngnix 支持 Rewrite 功能。

1、下载 PCRE 安装包，下载地址： http://downloads.sourceforge.net/project/pcre/pcre/8.35/pcre-8.35.tar.gz

```
[root@bogon src]# wget http://downloads.sourceforge.net/project/pcre/pcre/8.35/pcre-8.35.tar.gz
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_2.png)

```
[root@bogon src]# tar zxvf pcre-8.35.tar.gz
```

3、进入安装包目录

```
[root@bogon src]# cd pcre-8.35
```

4、编译安装 

```
[root@bogon pcre-8.35]# ./configure
[root@bogon pcre-8.35]# make && make install
```

5、查看pcre版本

```
[root@bogon pcre-8.35]# pcre-config --version
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_3.png)

1、下载 Nginx，下载地址：http://nginx.org/download/nginx-1.6.2.tar.gz

```
[root@bogon src]# wget http://nginx.org/download/nginx-1.6.2.tar.gz
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_4.png) 2、解压安装包

```
[root@bogon src]# tar zxvf nginx-1.6.2.tar.gz
```

3、进入安装包目录

```
[root@bogon src]# cd nginx-1.6.2
```

4、编译安装

```
[root@bogon nginx-1.6.2]# ./configure --prefix=/usr/local/webserver/nginx --with-http_stub_status_module --with-http_ssl_module --with-pcre=/usr/local/src/pcre-8.35
[root@bogon nginx-1.6.2]# make
[root@bogon nginx-1.6.2]# make install
```

5、查看nginx版本

```
[root@bogon nginx-1.6.2]# /usr/local/webserver/nginx/sbin/nginx -v
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_5.png)

------

## Nginx 配置

创建 Nginx 运行使用的用户 www：

```
[root@bogon conf]# /usr/sbin/groupadd www 
[root@bogon conf]# /usr/sbin/useradd -g www www
```

配置nginx.conf ，将/usr/local/webserver/nginx/conf/nginx.conf替换为以下内容

```
[root@bogon conf]#  cat /usr/local/webserver/nginx/conf/nginx.conf

user www www;
worker_processes 2; #设置值和CPU核心数一致
error_log /usr/local/webserver/nginx/logs/nginx_error.log crit; #日志位置和日志级别
pid /usr/local/webserver/nginx/nginx.pid;
#Specifies the value for maximum file descriptors that can be opened by this process.
worker_rlimit_nofile 65535;
events
{
  use epoll;
  worker_connections 65535;
}
http
{
  include mime.types;
  default_type application/octet-stream;
  log_format main  '$remote_addr - $remote_user [$time_local] "$request" '
               '$status $body_bytes_sent "$http_referer" '
               '"$http_user_agent" $http_x_forwarded_for';
  
#charset gb2312;
     
  server_names_hash_bucket_size 128;
  client_header_buffer_size 32k;
  large_client_header_buffers 4 32k;
  client_max_body_size 8m;
     
  sendfile on;
  tcp_nopush on;
  keepalive_timeout 60;
  tcp_nodelay on;
  fastcgi_connect_timeout 300;
  fastcgi_send_timeout 300;
  fastcgi_read_timeout 300;
  fastcgi_buffer_size 64k;
  fastcgi_buffers 4 64k;
  fastcgi_busy_buffers_size 128k;
  fastcgi_temp_file_write_size 128k;
  gzip on; 
  gzip_min_length 1k;
  gzip_buffers 4 16k;
  gzip_http_version 1.0;
  gzip_comp_level 2;
  gzip_types text/plain application/x-javascript text/css application/xml;
  gzip_vary on;
 
  #limit_zone crawler $binary_remote_addr 10m;
 #下面是server虚拟主机的配置
 server
  {
    listen 80;#监听端口
    server_name localhost;#域名
    index index.html index.htm index.php;
    root /usr/local/webserver/nginx/html;#站点目录
      location ~ .*\.(php|php5)?$
    {
      #fastcgi_pass unix:/tmp/php-cgi.sock;
      fastcgi_pass 127.0.0.1:9000;
      fastcgi_index index.php;
      include fastcgi.conf;
    }
    location ~ .*\.(gif|jpg|jpeg|png|bmp|swf|ico)$
    {
      expires 30d;
  # access_log off;
    }
    location ~ .*\.(js|css)?$
    {
      expires 15d;
   # access_log off;
    }
    access_log off;
  }

}
```

检查配置文件ngnix.conf的正确性命令：

```
[root@bogon conf]# /usr/local/webserver/nginx/sbin/nginx -t
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_6.png)

## 启动 Nginx

Nginx 启动命令如下：

```
[root@bogon conf]# /usr/local/webserver/nginx/sbin/nginx
```

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_7.png)

## 访问站点

从浏览器访问我们配置的站点ip：

![img](http://image92.360doc.com/DownloadImg/2015/12/1420/63015322_8.png)

## Nginx 其他命令

以下包含了 Nginx 常用的几个命令：

```
/usr/local/webserver/nginx/sbin/nginx -s reload            # 重新载入配置文件
/usr/local/webserver/nginx/sbin/nginx -s reopen            # 重启 Nginx
/usr/local/webserver/nginx/sbin/nginx -s stop              # 停止 Nginx
```
