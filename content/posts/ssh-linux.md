---
title: "使用SSH密钥对连接Linux实例"
slug: "ssh-linux"
date: "2020-03-04T10:24:18.668Z"
updated: "2026-12-18T02:32:44.557Z"
categories: ["云服务器 ECS"]
tags: []
---
## 前提条件

- 已创建密钥对并下载.pem私钥文件。
- 已创建实例。
- 已为实例绑定密钥对。
- 已为实例分配固定公网IP或EIP。
- 使实例进入运行中状态。
- 为实例所在的安全组添加安全组规则，放行对相应端口（例如SSH协议默认的22端口）的访问。

## 在Windows环境中使用密钥对

下面以PuTTYgen为例介绍如何将私钥文件格式从.pem转换为.ppk，并以PuTTY为例介绍如何使用密钥对连接Linux实例。

1. 下载并安装PuTTYgen和PuTTY。

   下载链接如下：

   - [PuTTYgen](https://the.earth.li/~sgtatham/putty/latest/w64/puttygen.exe)
   - [PuTTY](https://the.earth.li/~sgtatham/putty/latest/w64/putty.exe)

2. 将.pem私钥文件转换为.ppk私钥文件。

   1. 启动PuTTYgen。

      本示例中的PuTTYgen版本为0.71。

   2. 选择**Type of key to generate**为**RSA**，然后单击**Load**。

      [![windows_puttygen_1](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/8965033851/p51179.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/8965033851/p51179.png)

   3. 选择**All Files**。

      [![windows_puttygen_2](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/8965033851/p5188.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/8965033851/p5188.png)

   4. 选择待转换的.pem私钥文件。

   5. 在弹出的对话框中，单击**确定**。

   6. 单击**Save private key**。

   7. 在弹出的对话框中，单击**是**。

   8. 指定.ppk私钥文件的名称，然后单击**保存**。

3. 启动PuTTY。

4. 配置用于身份验证的私钥文件。

   1. 选择**Connection > SSH > Auth**。
   2. 单击**Browse…**。
   3. 选择转换好的.ppk私钥文件。

   [![windows_putty_3](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p5191.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p5191.png)

5. 配置连接Linux实例所需的信息。

   1. 单击**Session**。

   2. 在**Host Name (or IP address)**中输入登录账号和实例公网IP地址。

      格式为**root@IP 地址**，例如root@10.10.xx.xxx。

   3. 在**Port**中输入端口号**22**。

   4. 选择**Connection type**为**SSH**。

   [![windows_putty_4](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p5192.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p5192.png)

6. 单击**Open**。

   当出现以下提示时，说明您已经成功地使用SSH密钥对登录了实例。[![windows_putty_5](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p51203.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/9965033851/p51203.png)

-------------

## 在支持SSH命令的环境中使用密钥对（通过命令配置）

在支持SSH命令的环境（例如Linux、Windows下的MobaXterm）中通过命令配置所需信息

1. 找到.pem私钥文件在本地机上的存储路径

2. 运行以下命令修改私钥文件的属性。

   ```
   chmod 400 [.pem私钥文件在本地机上的存储路径]
   ```

   示例如下：

   ```
   chmod 400 ~/.ssh/ecs.pem
   ```

3. 运行以下命令连接至实例。

   ```
   ssh -i [.pem私钥文件在本地机上的存储路径] root@[公网IP地址]
   ```

   

   

   ------------

## 在支持SSH命令的环境中使用密钥对（通过config文件配置）

在Linux和其他支持SSH命令的环境（例如Windows下的MobaXterm）中通过config配置所需信息

1. 进入用户主目录下的.ssh目录，按照如下方式修改config文件。

   ~/.ssh/ecs.pem为私钥文件在本地机上的存储路径。

   ```
   Host ecs    // 输入ECS实例的名称
   HostName 192.*.*.*   // 输入ECS实例的公网IP地址
   Port 22   // 输入端口号，默认为22
   User root   // 输入登录账号
   IdentityFile ~/.ssh/ecs.pem // 输入.pem私钥文件在本机的地址
   ```

2. 保存config文件。

3. 重启SSH。

4. 运行命令连接至实例。

   ```
   ssh [ECS实例的名称]
   ```

   

--------------
