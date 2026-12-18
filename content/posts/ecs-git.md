---
title: "阿里云ECS上搭建私人Git仓库"
slug: "ecs-git"
date: "2020-03-04T16:26:37.640Z"
updated: "2026-12-18T02:32:44.578Z"
categories: ["云服务器 ECS"]
tags: []
---
####  阿里云ECS服务器部署

##### 1. 思路

我们首先要在服务器端建立一个目录，用于存储这些HTML文件，我的是`/usr/DragonBaby308/hexo`，同时这个目录也要是Nginx配置文件中的网站根目录。
而我们要如何将这些文件发送到服务器呢？一个简单的方式就是通过git发送，所以我们需要在服务器搭建一个git仓库，我的是`/usr/DragonBaby308/repo/blog.git`。
现在，我们的HTML文件被发送到了`blog.git`中，我们通过git的钩子函数（hook）同步到`hexo`目录中，就能够被Nginx识别，展示给用户了。
[![Hexo服务器部署流程](https://tva1.sinaimg.cn/large/007rAy9hgy1g3a6qdefv9j30rs0go3zo.jpg)](https://tva1.sinaimg.cn/large/007rAy9hgy1g3a6qdefv9j30rs0go3zo.jpg)

# 阿里云ECS上搭建私人Git仓库

------

## （一）本地下载、安装`XShell`和`Xftp`

**有其他手段实现本地操控远程服务器的可以忽略此步骤**

工欲善其事，必先利其器。
我们首先下载并安装`XShell`（一个在本地操作服务器命令行的工具）和`Xftp`（一个本地和服务器进行文件传输的工具），这里推荐使用[非商业用途免费下载](https://www.netsarang.com/zh/free-for-home-school/)

------

## （二）服务器安装`git`

**服务器上已经安装了git的可以忽略此步骤**

# apt update; apt install git

```
git --version       #检查是否安装了git，我的版本是1.8.3.1yum install -y git
```

------

## （三）创建`git`用户，配置其`sudo`权限

在`bash`中输入如下命令：

```
useradd git  sudo passwd git   sudo chmod 740 /etc/sudoers   #  修改/etc/sudoers为可写  vim /etc/sudoers
```

打开`/etc/sudoers`文件后，在`root ALL=(ALL) ALL`后添加`git ALL=(ALL) ALL`，保存退出。
[![修改git用户为管理员](https://tva1.sinaimg.cn/large/007rAy9hgy1g3adqw7bmzj30nc08cjrs.jpg)](https://tva1.sinaimg.cn/large/007rAy9hgy1g3adqw7bmzj30nc08cjrs.jpg)

[修改git用户为管理员](https://tva1.sinaimg.cn/large/007rAy9hgy1g3adqw7bmzj30nc08cjrs.jpg)

------

## （四）生成SSH密钥 、 建立SSH信任关系

### （1）本地生成SSH密钥

**已经生成SSH密钥的可以跳过这一步，没有生成SSH密钥的注意：如果你不想每次使用公钥时输入密码，这一步最好不要设置密码**
`ssh-keygen -t rsa`
以Windows系统为例，执行此命令后，会在`C:\Users\YourUserName\.ssh`目录下创建`id_rsa`和`id_rsa.pub`两个文件，其中`id_rsa.pub`这个公钥就是我们需要的，复制下来。

### （2）在本地和服务器建立SSH信任关系

#### **git服务器打开RSA认证**（这一步非常重要）

在bash中输入`vim /etc/ssh/sshd_config`，将`RSAAuthentication`和`PubkeyAuthentication` 修改为`yes`，
`AuthorizedKeysFile`修改为`.ssh/authorized_keys`。如图：
[![开启RSA认证](https://tva1.sinaimg.cn/large/007rAy9hgy1g3aen7pixpj30m607ldg5.jpg)](https://tva1.sinaimg.cn/large/007rAy9hgy1g3aen7pixpj30m607ldg5.jpg)

#### SSH认证

在bash中输入如下命令：

```
su git    # 切换到git用户，接下来的操作都通过git用户完成  
sudo mkdir ~/.ssh 
vim ~/.ssh/authorized_keys
```

将之前得到的id_rsa.pub公钥复制粘贴到authorized_keys中，继续执行：

```
chmod 600 ~/.ssh/authorzied_keys  # 修改权限 
chmod 700 ~/.ssh
```

如果你在本地通过`ssh git@YourServerIP`命令（其中YourServerIP是你的服务器IP），能够连接到服务器，说明到这一步为止，你都成功了。

------

## （五）服务器创建git空仓库 & 设置钩子函数（Hook）

在bash中输入如下命令：

```
mkdir hexo && cd hexo     # git仓库所在位置/usr/DragonBaby308/hexogit init --bare blog.git  # 创建一个空的git仓库，我的是blog.git   sudo chown -R git:git blog.git  # 将git仓库目录的拥有者设置为git用户
```

通过如下命令修改钩子函数（Hook）post-receive：

```
cd blog.git/hooks         # 进入钩子函数目录  vim post-receive           # 通过vim修改钩子函数post-receive
```

> vim的使用方法不清楚的请参考：[《Linux Shell编程及Vim的使用》](http://www.dragonbaby308.com/Linux-Shell-Vim/)

> 什么是钩子函数（Hook）？
> 钩子函数可以简单理解为一个触发器，当git进行指定操作（如：push/merge/pull）时就会触发，被存储在**.git/hooks**目录下。
> 其中post-receive函数是服务器钩子，会在整个push动作结束后运行，可以实现如给某个邮件列表发送邮件的功能。

post-receive函数中输入：
`git --work-tree=Hexo项目实际位置 --git-dir=git仓库所在位置 checkout -f`
比如我的，就是：
`git --work-tree=/usr/DragonBaby308/hexo --git-dir=/usr/DragonBaby308/repo/blog.git checkout -f`
post-receive钩子函数修改完毕后，需要修改其权限：

```
# 修改钩子函数权限chmod +x post-receive# 修改项目部署目录拥有者为gitsudo chown -R git:git /usr/DragonBaby308/hexo
```

------

## （六）禁用git用户bash权限

在bsh中输入如下命令：

```
sudo chmod 400 /etc/sudoers   # 不要忘记，将/etc/sudoers改为只读   vim /etc/passwd             # 禁用git用户bash权限
```

将`git:x:1003:1003:,,,:/home/git:/bin/bash`改成：
`git:x:1003:1003:,,,:/home/git:/usr/bin/git-shell`，
这样git就不可用bash了。

##### 2. 服务器上搭建私人git仓库

搭建自己的私人git仓库，并与本地建立SSH信任，详见[《阿里云ECCS上搭建私人Git仓库》](http://www.dragonbaby308.com/ECS-Git/)。
完成此步后，可以得到一个repo目录下的私人仓库，和一个hexo目录，作为Hexo应用部署目录。

##### 3. 服务器上搭建Nginx

> 什么是Nginx？
> Nginx (engine x) 是一个高性能的HTTP和反向代理web服务器，可以提供诸如负载均衡、动静分离的功能。
> 【代理服务器】：代理服务器相当于一个中介，介于客户端和服务器之间，客户端与服务器的通信通过代理服务器进行。
> 【正向代理】：代理服务器代理客户端，服务器直接和代理服务器通信，不关心客户端是谁，比如**科学上网**。
> 【反向代理】：代理服务器代理服务器，客户端不知道访问的具体是哪台服务器，可以对客户端屏蔽服务器端的细节，也能做到负载均衡。
> 【负载均衡】：使用服务器集群代替单台服务器的工作时，将访问的压力分摊到不同的服务器，防止某台服务器压力过大。
> 【动静分离】：将网站静态资源（HTML，JavaScript，CSS，img等文件）与后台应用分开部署，提高用户访问静态代码的速度，降低对后台应用访问。

我们暂时只使用Nginx的反响代理功能，配置网页根目录为Hexo应用部署目录`/usr/DragonBaby308/hexo`，详见[《阿里云ECS服务器上安装Nginx》](http://www.dragonbaby308.com/ECS-Nginx/)。

##### 4. 服务器安装node.js环境

```
yum install -y nodejsnode -v #查看node.js版本npm -v  #查看npm版本
```

##### 5. 本地Hexo部署

本地的Hexo安装在上上节有详细介绍，不再介绍。
我们直接在本地Hexo目录下，找到_config.yaml文件，在#Deployment做如下修改：

```
# Deployment# Docs: https://hexo.io/docs/deployment.htmldeploy:  type: git                                                       #用户名  repo: git@106.14.153.30:/usr/DragonBaby308/repo/blog.git        #私人git仓库  branch: master                                                  #“type:”、“repo:”和“branch:”后都要带一个空格
```

修改完成后，我们通过`hexo clean`和`hexo d -g`即可部署。

[![Bravo!](https://tva1.sinaimg.cn/large/007rAy9hgy1g3ac9u5dcmj31k40rkmzg.jpg)](https://tva1.sinaimg.cn/large/007rAy9hgy1g3ac9u5dcmj31k40rkmzg.jpg)
